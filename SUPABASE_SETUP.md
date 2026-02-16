# Supabase Backend Setup Guide

## Prerequisites
1. Supabase account (free tier available)
2. Google Cloud Console account (for Google OAuth)

## Setup Steps

### 1. Supabase Project Setup
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your Project URL and API keys from Settings → API
3. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

### 2. Database Schema
1. In your Supabase project, go to SQL Editor
2. Copy and run the contents of `supabase_schema.sql`
3. This will create all necessary tables and set up Row Level Security

### 3. Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing one
3. Enable the Google+ API
4. Go to Credentials → OAuth 2.0 Client IDs
5. Create credentials for Web application
6. Add your callback URL: `https://your-project.supabase.co/auth/v1/callback`
7. Add authorized JavaScript origins: `http://localhost:5173` (for development)
8. Copy the Client ID to your `.env` file:
   ```
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```

### 4. Configure Supabase Authentication
1. In Supabase Dashboard → Authentication → Providers
2. Enable Email provider
3. Enable Google provider and add your Google Client ID and Secret
4. Enable Apple and Azure providers as needed

### 5. Environment Variables
Create a `.env` file in your project root:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=https://your-api-url
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

## Project Structure
```
src/
├── lib/
│   └── supabase.ts          # Supabase client configuration
├── services/
│   ├── authService.ts       # Authentication logic
│   └── videoService.ts      # Video management logic
├── contexts/
│   └── AuthContext.tsx      # React authentication context
├── components/
│   └── CustomToast.tsx      # Toast notifications
└── pages/
    ├── Index.tsx            # Landing page with auth
    ├── Plans.tsx            # Plan selection
    └── Dashboard.tsx        # Main dashboard
```

## Key Features Implemented

### Authentication
- ✅ Email/password signup and login
- ✅ Google OAuth integration
- ✅ Apple OAuth integration
- ✅ Microsoft/Azure OAuth integration
- ✅ Password reset functionality
- ✅ User profile management

### Video Management
- ✅ Video generation with plan limits
- ✅ Video storage and retrieval
- ✅ Favorite videos
- ✅ Video sharing
- ✅ Video deletion and renaming

### Plan Management
- ✅ Plan assignment and tracking
- ✅ Video generation limits per plan
- ✅ Monthly usage tracking

### Security
- ✅ Row Level Security (RLS) policies
- ✅ User data isolation
- ✅ Secure authentication flows

## Usage Examples

### Authentication
```typescript
import { useAuth } from '@/contexts/AuthContext'

const { user, signUp, signIn, signOut } = useAuth()

// Sign up
await signUp('email@example.com', 'password', {
  full_name: 'John Doe',
  phone_number: '1234567890',
  country_code: '+1'
})

// Sign in
await signIn('email@example.com', 'password')

// Sign out
await signOut()
```

### Video Operations
```typescript
import { VideoService } from '@/services/videoService'

// Generate video
const result = await VideoService.generateVideo(userId, {
  topic: 'Photosynthesis',
  duration: 5,
  detailLevel: 'basic'
})

// Get user videos
const { data: videos } = await VideoService.getUserVideos(userId)

// Toggle favorite
await VideoService.toggleFavorite(videoId, userId)
```

## Deployment
1. Build your project: `npm run build`
2. Deploy to your preferred hosting (Vercel, Netlify, etc.)
3. Update environment variables in your hosting platform
4. Update Google OAuth authorized origins to your production URL

## Troubleshooting
- Check browser console for authentication errors
- Verify Supabase project settings and API keys
- Ensure Google OAuth credentials are correct
- Check Supabase database connection and RLS policies

## Next Steps
- Implement real video generation API integration
- Add more social providers (Facebook, GitHub)
- Implement payment processing for paid plans
- Add admin dashboard for user management
- Set up email templates for password reset