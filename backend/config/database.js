import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env from project root (go up one level from backend/config)
dotenv.config({ path: resolve(__dirname, '../../.env') })
// Also try backend/.env as fallback
dotenv.config({ path: resolve(__dirname, '../.env') })

// Get environment variables with fallbacks
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''
const supabaseKey = supabaseServiceRoleKey || supabaseAnonKey

// Create client with proper error handling
let supabase = null

if (supabaseUrl && supabaseKey) {
    // Create client with explicit auth options
    supabase = createClient(supabaseUrl, supabaseKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    })
    
    // Log which key is being used (for debugging)
    if (supabaseServiceRoleKey) {
        console.log('✅ Using Supabase Service Role Key (RLS bypassed)')
        console.log('   Key starts with:', supabaseServiceRoleKey.substring(0, 20) + '...')
        console.log('   Key length:', supabaseServiceRoleKey.length)
    } else if (supabaseAnonKey) {
        console.error('❌ CRITICAL: Using Supabase Anon Key (RLS enforced) - Service Role Key not found!')
        console.error('❌ RLS will be enforced and operations will FAIL!')
        console.error('❌ Please set SUPABASE_SERVICE_ROLE_KEY in your .env file')
        console.error('   Current anon key starts with:', supabaseAnonKey.substring(0, 20) + '...')
        console.error('')
        console.error('   To fix:')
        console.error('   1. Go to Supabase Dashboard → Settings → API')
        console.error('   2. Copy the "service_role" key (secret, not anon)')
        console.error('   3. Add to .env: SUPABASE_SERVICE_ROLE_KEY=your-service-role-key')
        console.error('   4. Restart the backend server')
    }
    
    // Verify the key is actually a service role key (starts with 'eyJ' for JWT)
    if (supabaseServiceRoleKey && !supabaseServiceRoleKey.startsWith('eyJ')) {
        console.error('❌ WARNING: SUPABASE_SERVICE_ROLE_KEY does not look like a valid JWT token!')
        console.error('   Service role keys should start with "eyJ"')
        console.error('   Make sure you copied the "service_role" key, not the "anon" key')
    }
} else {
    console.warn('⚠️  Supabase credentials not found. Some features may not work.')
    console.warn('Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env')

    // Create a mock client to prevent crashes
    supabase = {
        auth: {
            getUser: async () => ({ data: { user: null }, error: { message: 'Supabase not configured' } }),
            getSession: async () => ({ data: { session: null }, error: { message: 'Supabase not configured' } }),
        },
        from: () => ({
            select: () => ({ data: [], error: { message: 'Supabase not configured' } }),
            insert: () => ({ data: null, error: { message: 'Supabase not configured' } }),
            update: () => ({ data: null, error: { message: 'Supabase not configured' } }),
        }),
        storage: {
            from: () => ({
                upload: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
                getPublicUrl: () => ({ data: { publicUrl: '' } }),
            }),
        },
    }
}

export { supabase }
export default supabase

