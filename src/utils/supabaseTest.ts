import { supabase } from '@/lib/supabase'

export const testSupabaseConnection = async () => {
  try {
    // Test basic connection
    const { data, error } = await supabase
      .from('plans')
      .select('id, name, video_limit_monthly')
      .limit(1)
    
    if (error) {
      console.error('Supabase connection error:', error)
      return { success: false, error }
    }
    
    console.log('✅ Supabase connection successful!')
    console.log('Sample data:', data)
    return { success: true, data }
  } catch (error) {
    console.error('Connection test failed:', error)
    return { success: false, error }
  }
}

// Test authentication
export const testAuth = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) {
      console.error('Auth test error:', error)
      return { success: false, error }
    }
    
    console.log('Auth test result:', user ? 'User logged in' : 'No user logged in')
    return { success: true, user }
  } catch (error) {
    console.error('Auth test failed:', error)
    return { success: false, error }
  }
}