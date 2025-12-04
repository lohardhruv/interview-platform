import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { supabase } from '../lib/supabase'

export default function ProtectedRoute({ children }) {
    const { user, loading, setUser, setLoading } = useAuthStore()
    const navigate = useNavigate()

    useEffect(() => {
        checkUser()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setUser(session?.user || null)
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [setUser, setLoading])

    const checkUser = async () => {
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user || null)

        if (!session) {
            navigate('/login')
        }

        setLoading(false)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-900">
                <div className="text-white">Loading...</div>
            </div>
        )
    }

    if (!user) {
        return null
    }

    return children
}


