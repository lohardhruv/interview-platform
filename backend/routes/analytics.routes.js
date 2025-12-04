import express from 'express'
import analyticsService from '../services/analytics.service.js'

const router = express.Router()

// Get comprehensive analytics
router.get('/:userId', async (req, res) => {
    try {
        const analytics = await analyticsService.getUserAnalytics(req.params.userId)
        res.json({ success: true, data: analytics })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

export default router


