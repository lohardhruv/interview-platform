import express from 'express'
import interviewService from '../services/interview.service.js'

const router = express.Router()

// Get user's interview history
router.get('/history/:userId', async (req, res) => {
    try {
        const interviews = await interviewService.getUserInterviews(req.params.userId)
        res.json({ success: true, data: interviews })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

// Get interview by ID
router.get('/:interviewId', async (req, res) => {
    try {
        const interview = await interviewService.getInterviewById(
            req.params.interviewId,
            req.userId
        )
        res.json({ success: true, data: interview })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

// Create new interview
router.post('/', async (req, res) => {
    try {
        const interview = await interviewService.createInterview(req.userId, req.body)
        res.json({ success: true, data: interview })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

// Update interview
router.put('/:interviewId', async (req, res) => {
    try {
        const interview = await interviewService.updateInterview(
            req.params.interviewId,
            req.userId,
            req.body
        )
        res.json({ success: true, data: interview })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

// Complete interview
router.post('/:interviewId/complete', async (req, res) => {
    try {
        const { finalScore } = req.body
        const interview = await interviewService.completeInterview(
            req.params.interviewId,
            req.userId,
            finalScore
        )
        res.json({ success: true, data: interview })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

export default router


