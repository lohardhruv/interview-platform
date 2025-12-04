import { supabase } from '../config/database.js'

export const authenticateUser = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '')

        if (!token) {
            return res.status(401).json({ success: false, error: 'No token provided' })
        }

        const { data: { user }, error } = await supabase.auth.getUser(token)

        if (error || !user) {
            return res.status(401).json({ success: false, error: 'Invalid token' })
        }

        req.userId = user.id
        req.user = user
        next()
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}


