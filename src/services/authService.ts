import { supabase, UserProfile } from '@/lib/supabase'
import { CustomToast } from '@/components/CustomToast'

// Authentication Service
export class AuthService {
  // Sign up with email and password
  static async signUpWithEmail(email: string, password: string, userData: {
    full_name: string
    phone_number: string
    country_code: string
  }) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.full_name,
            phone_number: userData.phone_number,
            country_code: userData.country_code
          }
        }
      })

      if (error) throw error

      // Create user profile in database
      if (data.user) {
        await this.createUserProfile(data.user.id, {
          email,
          full_name: userData.full_name,
          phone_number: userData.phone_number,
          country_code: userData.country_code
        });
      }

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Sign in with email and password
  static async signInWithEmail(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Sign in with Google
  static async signInWithGoogle() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      })
      
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Handle Google OAuth callback and extract user data
  static async handleGoogleCallback() {
    try {
      // Get the current session which should contain Google user data
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        return { data: null, error: sessionError };
      }
      
      if (!session?.user) {
        return { data: null, error: new Error('No user session found') };
      }
      
      const user = session.user;
      console.log('Google user data:', user);
      console.log('User metadata:', user.user_metadata);
      console.log('App metadata:', user.app_metadata);
      console.log('Raw session data:', session);
      
      // Extract Google profile data
      const googleUserData = {
        id: user.id,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
        profile_image_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
        // Google doesn't provide phone or country directly
        phone_number: '',
        country_code: this.extractCountryCode(user)
      };
      
      console.log('Extracted Google user data:', googleUserData);
      
      // Check if user profile already exists
      const { data: existingProfile } = await this.getUserProfile(user.id);
      
      if (!existingProfile) {
        // Create new profile with Google data
        const { data: profile, error: createError } = await this.createUserProfile(user.id, {
          email: googleUserData.email,
          full_name: googleUserData.full_name,
          phone_number: googleUserData.phone_number,
          country_code: googleUserData.country_code,
          profile_image_url: googleUserData.profile_image_url
        });
        
        if (createError) {
          console.error('Error creating profile:', createError);
          return { data: null, error: createError };
        }
        
        return { data: profile, error: null };
      }
      
      // Update existing profile with Google data if needed
      const updates: Partial<UserProfile> = {};
      if (googleUserData.full_name && !existingProfile.full_name) {
        updates.full_name = googleUserData.full_name;
      }
      if (googleUserData.profile_image_url && !existingProfile.profile_image_url) {
        updates.profile_image_url = googleUserData.profile_image_url;
      }
      
      if (Object.keys(updates).length > 0) {
        const { data: updatedProfile, error: updateError } = await this.updateUserProfile(user.id, updates);
        if (updateError) {
          console.error('Error updating profile:', updateError);
        }
      }
      
      return { data: existingProfile, error: null };
      
    } catch (error: any) {
      console.error('Error handling Google callback:', error);
      return { data: null, error };
    }
  }

  // Extract country code from Google user data
  static extractCountryCode(user: any): string {
    // Try to extract from various Google metadata fields
    const locale = user.user_metadata?.locale || user.user_metadata?.language;
    if (locale) {
      // Extract country code from locale (e.g., 'en-US' -> 'us')
      const parts = locale.split('-');
      if (parts.length > 1) {
        return parts[1].toLowerCase();
      }
    }
    
    // Default to 'us' if no country detected
    return 'us';
  }

  // Sign in with Apple
  static async signInWithApple() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      })
      
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Sign in with Microsoft
  static async signInWithMicrosoft() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'azure',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      })
      
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Password reset
  static async resetPassword(email: string, showToast: (message: string, type: 'error' | 'success') => void) {
    try {
      // First check if user exists
      const { data: users, error: fetchError } = await supabase
        .from('user_profiles')
        .select('email')
        .eq('email', email)
        .single()

      if (fetchError || !users) {
        showToast('No account exists with this email. Please create a new account.', 'error')
        return { data: null, error: fetchError }
      }

      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`
      })

      if (error) throw error
      
      showToast('Password reset email sent successfully!', 'success')
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Sign out
  static async signOut() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { error: null }
    } catch (error: any) {
      return { error }
    }
  }

  // Get current user
  static async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error) throw error
      return { user, error: null }
    } catch (error: any) {
      return { user: null, error }
    }
  }

  // Get user profile
  static async getUserProfile(userId: string) {
    try {
      console.log('Fetching profile for user ID:', userId);
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      console.log('Profile fetch result:', { data, error });
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      console.error('Profile fetch error:', error);
      return { data: null, error }
    }
  }

  // Create user profile
  static async createUserProfile(userId: string, profileData: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .insert({
          id: userId,
          ...profileData
        })
        .select()
        .single()
      
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Update user profile
  static async updateUserProfile(userId: string, updates: Partial<UserProfile>) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single()
      
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  // Listen to auth state changes
  static onAuthStateChange(callback: (event: any, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }
}