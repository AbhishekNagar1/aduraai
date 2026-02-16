import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { AuthService } from '@/services/authService'
import { supabase, UserProfile } from '@/lib/supabase'

interface AuthContextType {
  user: any
  userProfile: UserProfile | null
  loading: boolean
  signUp: (email: string, password: string, userData: { full_name: string; phone_number: string; country_code: string }) => Promise<any>
  signIn: (email: string, password: string) => Promise<any>
  signInWithGoogle: () => Promise<any>
  signInWithApple: () => Promise<any>
  signInWithMicrosoft: () => Promise<any>
  signOut: () => Promise<any>
  resetPassword: (email: string) => Promise<any>
  updateProfile: (updates: Partial<UserProfile>) => Promise<any>
  refreshUserProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const refreshTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  // Load user profile once and subscribe to real-time updates
  const loadUserProfile = async () => {
    const userId = user?.id || user?.user_metadata?.sub;
    console.log('User object:', user);
    console.log('Attempting to load profile for user ID:', userId);
    
    if (userId) {
      try {
        const { data: profile, error } = await AuthService.getUserProfile(userId);
        if (error) {
          console.error('Profile fetch error:', error);
          setUserProfile(null);
        } else {
          setUserProfile(profile);
          console.log('Profile loaded successfully:', profile);
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        setUserProfile(null);
      }
    } else {
      console.log('No user ID available for profile loading');
      console.log('User object structure:', JSON.stringify(user, null, 2));
    }
  }

  // Subscribe to real-time profile changes (startup best practice)
  const subscribeToProfileChanges = () => {
    if (!user?.id) return;
    
    const channel = supabase
      .channel(`user_profile_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_profiles',
          filter: `id=eq.${user.id}`
        },
        (payload) => {
          // Only update if data actually changed
          if (JSON.stringify(payload.new) !== JSON.stringify(userProfile)) {
            setUserProfile(payload.new as UserProfile);
            if (process.env.NODE_ENV === 'development') {
              console.log('Profile updated via real-time:', payload.new);
            }
          }
        }
      )
      .subscribe();
    
    return channel;
  }

  // Refresh user profile (fetch from database)
  const refreshUserProfile = async () => {
    console.log('Refreshing user profile from database');
    await loadUserProfile();
  }

  // Initialize auth state
  useEffect(() => {
    let profileSubscription: any = null;
    let isMounted = true;
    
    const initializeAuth = async () => {
      try {
        console.log('=== AUTH INITIALIZATION START ===');
        
        // Check if we have tokens in localStorage
        const storedSession = localStorage.getItem('sb-pglrajqkpagvmxxdvzoa-auth-token');
        console.log('Stored session token exists:', !!storedSession);
        
        // First check for existing session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log('Session check result:', session, sessionError);
        
        if (!isMounted) return;
        
        if (sessionError && sessionError.name !== 'AbortError') {
          console.error('Session error:', sessionError);
        }
        
        // Then get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (!isMounted) return;
        
        if (userError && userError.name !== 'AbortError') {
          console.error('User fetch error:', userError);
        }
        
        console.log('Current user:', user);
        console.log('Current session:', session);
        console.log('User has session:', !!session);
        setUser(user);
        
        if (user && session) {
          console.log('Loading profile for authenticated user...');
          
          // Handle Google OAuth user data on initial load
          if (user.app_metadata?.provider === 'google') {
            console.log('Google OAuth user detected on initial load, processing profile data...');
            try {
              const { data: profileData, error } = await AuthService.handleGoogleCallback();
              if (error) {
                console.error('Error handling Google callback:', error);
              } else {
                console.log('Google profile processed on initial load:', profileData);
              }
            } catch (error) {
              console.error('Error processing Google user data on initial load:', error);
            }
          }
          
          await loadUserProfile();
          if (isMounted) {
            profileSubscription = subscribeToProfileChanges();
          }
        } else {
          console.log('No authenticated user/session found');
          console.log('User exists but no session:', !!user && !session);
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Error initializing auth:', error);
        }
      } finally {
        if (isMounted) {
          console.log('Auth initialization complete');
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session);
      if (!isMounted) return;
      
      // Clean up previous subscription
      if (profileSubscription) {
        profileSubscription.unsubscribe()
        profileSubscription = null
      }
      
      setUser(session?.user || null)
      
      if (session?.user) {
        console.log('Session user found, processing user data...');
        
        // Handle Google OAuth user data
        if (session.user.app_metadata?.provider === 'google') {
          console.log('Google OAuth user detected, processing profile data...');
          try {
            const { data: profileData, error } = await AuthService.handleGoogleCallback();
            if (error) {
              console.error('Error handling Google callback:', error);
            } else {
              console.log('Google profile processed:', profileData);
            }
          } catch (error) {
            console.error('Error processing Google user data:', error);
          }
        }
        
        // Load user profile
        await loadUserProfile();
        if (isMounted) {
          profileSubscription = subscribeToProfileChanges();
        }
      } else {
        console.log('No session user, clearing profile');
        setUserProfile(null);
      }
      
      if (isMounted) {
        setLoading(false);
      }
    })

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      if (profileSubscription) {
        profileSubscription.unsubscribe();
      }
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    }
  }, [])

  const signUp = async (email: string, password: string, userData: { 
    full_name: string; 
    phone_number: string; 
    country_code: string 
  }) => {
    const result = await AuthService.signUpWithEmail(email, password, userData)
    if (result.data?.user) {
      setUser(result.data.user)
      await loadUserProfile()
    }
    return result
  }

  const signIn = async (email: string, password: string) => {
    const result = await AuthService.signInWithEmail(email, password)
    if (result.data?.user) {
      setUser(result.data.user)
      await loadUserProfile()
    }
    return result
  }

  const signInWithGoogle = async () => {
    console.log('Initiating Google sign-in...');
    const result = await AuthService.signInWithGoogle();
    if (result.error) {
      console.error('Google sign-in error:', result.error);
    }
    return result;
  }

  const signInWithApple = async () => {
    return AuthService.signInWithApple()
  }

  const signInWithMicrosoft = async () => {
    return AuthService.signInWithMicrosoft()
  }

  const signOut = async () => {
    const result = await AuthService.signOut()
    if (!result.error) {
      setUser(null)
      setUserProfile(null)
    }
    return result
  }

  const resetPassword = async (email: string) => {
    // This would need to be passed a toast function
    // For now, we'll implement it in the component
    return { data: null, error: new Error('Not implemented in context') }
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user?.id) return { data: null, error: new Error('No user logged in') }
    
    const result = await AuthService.updateUserProfile(user.id, updates)
    if (result.data) {
      setUserProfile(result.data)
    }
    return result
  }

  const value = {
    user,
    userProfile,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithApple,
    signInWithMicrosoft,
    signOut,
    resetPassword,
    updateProfile,
    refreshUserProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}