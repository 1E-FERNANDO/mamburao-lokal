import { createClient } from '@supabase/supabase-js'

// Public project settings. The anon key is meant to be public: it ships to every
// browser anyway, and data access is protected by the database's Row Level Security.
// These are used when the hosting environment variables are missing or malformed
// (for example a masked "eyJhbGci•••" value pasted into the Vercel dashboard).
const FALLBACK_URL = 'https://bleewcqfwjgfnrdtnlvy.supabase.co'
const FALLBACK_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsZWV3Y3Fmd2pnZm5yZHRubHZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNDExNDksImV4cCI6MjExMTcxNzE0OX0.eiLD5ynhDe1_99_pJn59V0xQ5wOMohSFwM7JvsW3-B8'

const isValidUrl = (value) => typeof value === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(value.trim())
// A JWT (three base64url parts) or a new-style publishable key.
const isValidKey = (value) => typeof value === 'string'
  && (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value.trim()) || /^sb_publishable_[A-Za-z0-9_-]+$/.test(value.trim()))

const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Use the environment values only when both are well-formed, so the URL and key always belong together.
const useEnv = isValidUrl(envUrl) && isValidKey(envKey)
if (!useEnv && (envUrl || envKey)) {
  console.warn('Supabase environment variables are missing or malformed; using the built-in project settings.')
}

const supabaseUrl = useEnv ? envUrl.trim() : FALLBACK_URL
const supabaseAnonKey = useEnv ? envKey.trim() : FALLBACK_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})
