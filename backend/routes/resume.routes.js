import express from 'express'
import resumeService from '../services/resume.service.js'

const router = express.Router()

// Upload resume
router.post('/upload', async (req, res) => {
    try {
        // This would handle multipart/form-data
        // For now, just return a mock URL
        const url = await resumeService.uploadResume(req.userId, req.file)
        res.json({ success: true, data: { url } })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

// Analyze resume
router.post('/analyze', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { resumeText, jobDescription } = req.body
        const analysis = await resumeService.analyzeResume(userId, resumeText, jobDescription)
        res.json({ success: true, data: analysis })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

export default router


