import Chatbot from '../../chatEngine.js'
import { supabase } from '../config/database.js'
import chatbotService from './chatbot.service.js'

class ResumeService {
    async uploadResume(userId, file) {
        const fileExt = file.originalname.split('.').pop()
        const fileName = `${userId}/${Date.now()}.${fileExt}`

        const { data, error } = await supabase.storage
            .from('resumes')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (error) throw error

        const { data: urlData } = supabase.storage
            .from('resumes')
            .getPublicUrl(fileName)

        return urlData.publicUrl
    }

    async getLatestResumeUrl(userId) {
        // Get the most recent interview with a resume URL
        const { data: interview, error } = await supabase
            .from('interviews')
            .select('resume_url, link_to_resume')
            .eq('user_id', userId)
            .or('resume_url.not.is.null,link_to_resume.not.is.null')
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (error || !interview) {
            return null
        }

        return interview.resume_url || interview.link_to_resume || null
    }

    async analyzeResume(userId, resumeText = null, jobDescription = null) {
        // Fetch user's latest resume URL if not provided
        if (!resumeText) {
            const resumeUrl = await this.getLatestResumeUrl(userId)
            if (resumeUrl) {
                resumeText = resumeUrl
            }
        }

        // Fetch user's interview history with detailed data
        const { data: interviews, error: interviewError } = await supabase
            .from('interviews')
            .select('*')
            .eq('user_id', userId)
            .eq('completed', true)
            .order('created_at', { ascending: false })
            .limit(20)

        if (interviewError) {
            console.error('Error fetching interviews:', interviewError)
        }

        // Fetch user's peer meeting scores
        const { data: peerScores, error: peerError } = await supabase
            .from('peer_meeting_scores')
            .select('*')
            .eq('rated_user_id', userId)
            .order('created_at', { ascending: false })
            .limit(20)

        if (peerError) {
            console.error('Error fetching peer scores:', peerError)
        }

        // Prepare comprehensive data for AI analysis
        const interviewSummary = this.prepareInterviewData(interviews)
        const peerFeedbackSummary = this.preparePeerData(peerScores)

        // Use Claude API for deep analysis
        const analysis = await this.performAIAnalysis(
            resumeText,
            jobDescription,
            interviewSummary,
            peerFeedbackSummary,
            interviews,
            peerScores
        )

        return analysis
    }

    prepareInterviewData(interviews) {
        if (!interviews || interviews.length === 0) {
            return { summary: 'No interview data available', details: [] }
        }

        const details = interviews.map(interview => {
            const scores = interview.feedback_scores || {}
            return {
                jobTitle: interview.job_title,
                companyName: interview.company_name,
                overallScore: interview.overall_score,
                technicalScores: scores.technical || {},
                softScores: scores.soft || {},
                completedAt: interview.completed_at,
                duration: interview.duration
            }
        })

        // Calculate trends
        const recentScores = interviews.slice(0, 5).map(i => i.overall_score).filter(Boolean)
        const olderScores = interviews.slice(5, 10).map(i => i.overall_score).filter(Boolean)

        const avgRecent = recentScores.length > 0
            ? recentScores.reduce((a, b) => a + b, 0) / recentScores.length
            : 0
        const avgOlder = olderScores.length > 0
            ? olderScores.reduce((a, b) => a + b, 0) / olderScores.length
            : 0

        return {
            summary: `${interviews.length} completed interviews with trend: ${avgRecent > avgOlder ? 'improving' : avgRecent < avgOlder ? 'declining' : 'stable'
                }`,
            details,
            totalCount: interviews.length,
            averageScore: interviews.filter(i => i.overall_score).length > 0
                ? Math.round(interviews.filter(i => i.overall_score).reduce((sum, i) => sum + i.overall_score, 0) / interviews.filter(i => i.overall_score).length)
                : null,
            trend: avgRecent - avgOlder
        }
    }

    preparePeerData(peerScores) {
        if (!peerScores || peerScores.length === 0) {
            return { summary: 'No peer feedback available', details: [] }
        }

        const details = peerScores.map(score => ({
            overallScore: score.overall_score,
            communicationScore: score.communication_score,
            technicalScore: score.technical_score,
            problemSolvingScore: score.problem_solving_score,
            feedbackText: score.feedback_text,
            createdAt: score.created_at
        }))

        const avgScores = {
            overall: Math.round(peerScores.filter(p => p.overall_score).reduce((sum, p) => sum + p.overall_score, 0) / peerScores.filter(p => p.overall_score).length) || 0,
            communication: Math.round(peerScores.filter(p => p.communication_score).reduce((sum, p) => sum + p.communication_score, 0) / peerScores.filter(p => p.communication_score).length) || 0,
            technical: Math.round(peerScores.filter(p => p.technical_score).reduce((sum, p) => sum + p.technical_score, 0) / peerScores.filter(p => p.technical_score).length) || 0,
            problemSolving: Math.round(peerScores.filter(p => p.problem_solving_score).reduce((sum, p) => sum + p.problem_solving_score, 0) / peerScores.filter(p => p.problem_solving_score).length) || 0
        }

        return {
            summary: `${peerScores.length} peer feedback sessions`,
            details,
            totalCount: peerScores.length,
            averageScores: avgScores
        }
    }

    async performAIAnalysis(resumeText, jobDescription, interviewSummary, peerFeedbackSummary, interviews, peerScores) {
        try {
            const prompt = `You are an expert career advisor and resume analyst. Analyze the following data comprehensively and provide detailed, actionable insights.
    
    ## Resume/Profile
    ${resumeText ? `Resume URL/Content: ${resumeText}` : 'No resume provided'}
    
    ## Target Job Description
    ${jobDescription || 'No specific job description provided'}
    
    ## Interview Performance History
    Total Interviews: ${interviewSummary.totalCount}
    Average Score: ${interviewSummary.averageScore || 'N/A'}
    Performance Trend: ${interviewSummary.summary}
    
    Detailed Interview Data:
    ${JSON.stringify(interviewSummary.details, null, 2)}
    
    ## Peer Feedback History
    Total Peer Sessions: ${peerFeedbackSummary.totalCount}
    Average Scores: ${JSON.stringify(peerFeedbackSummary.averageScores, null, 2)}
    
    Detailed Peer Feedback:
    ${JSON.stringify(peerFeedbackSummary.details, null, 2)}
    
    ---
    
    Based on this comprehensive data, provide a detailed analysis in the following JSON format:
    
    {
      "overallScore": <number 0-100 representing overall readiness>,
      "strengths": [
        "Specific strength with evidence from data",
        "Another strength with concrete examples"
      ],
      "weaknesses": [
        "Specific weakness identified from patterns",
        "Another area needing improvement"
      ],
      "suggestions": [
        "Actionable suggestion based on data gaps",
        "Specific recommendation for improvement"
      ],
      "skillBreakdown": {
        "technical": {
          "score": <0-100>,
          "analysis": "Detailed analysis of technical performance"
        },
        "communication": {
          "score": <0-100>,
          "analysis": "Detailed analysis of communication skills"
        },
        "problemSolving": {
          "score": <0-100>,
          "analysis": "Detailed analysis of problem-solving abilities"
        },
        "softSkills": {
          "score": <0-100>,
          "analysis": "Detailed analysis of soft skills"
        }
      },
      "gapAnalysis": {
        "missingSkills": ["skill1", "skill2"],
        "underemphasizedStrengths": ["strength1", "strength2"],
        "experienceGaps": ["gap1", "gap2"]
      },
      "resumeRecommendations": [
        "Specific resume improvement recommendation",
        "Another targeted suggestion"
      ],
      "interviewPreparation": [
        "Focus area based on past performance",
        "Specific topic to practice"
      ],
      "careerTrajectory": "Brief assessment of career readiness and trajectory"
    }
    
    Important:
    - Base ALL insights on the actual data provided
    - Identify specific patterns and trends from interview/peer history
    - If job description is provided, analyze gaps between current skills and requirements
    - Provide quantitative evidence where possible
    - Be specific and actionable, not generic
    - If insufficient data exists, clearly state this and recommend data collection
    - Calculate scores based on actual performance metrics, not arbitrary numbers`

            // Reuse the same Chatbot engine used for interviews, but point it at the app's public directory
            const chatbot = new Chatbot('public')
            const response = await chatbot.chat(prompt)
            const analysisText = response.text

            console.log("📝 Analysis Text:", analysisText)

            // Parse the JSON response, handling potential markdown code blocks
            const jsonMatch = analysisText.match(/\{[\s\S]*\}/)
            if (!jsonMatch) {
                throw new Error('Could not parse JSON from API response')
            }

            const analysis = JSON.parse(jsonMatch[0])

            // Enhance with computed metrics
            return {
                ...analysis,
                interviewCount: interviews?.length || 0,
                peerMeetingCount: peerScores?.length || 0,
                averageInterviewScore: interviewSummary.averageScore,
                averagePeerScore: peerFeedbackSummary.averageScores.overall,
                performanceTrend: interviewSummary.trend,
                lastAnalyzedAt: new Date().toISOString()
            }

        } catch (error) {
            console.error('AI Analysis Error:', error)

            // Fallback to basic analysis if AI fails
            return this.generateBasicAnalysis(interviews, peerScores, interviewSummary, peerFeedbackSummary)
        }
    }

    generateBasicAnalysis(interviews, peerScores, interviewSummary, peerFeedbackSummary) {
        // Fallback analysis when AI is unavailable
        const overallScore = interviewSummary.averageScore || peerFeedbackSummary.averageScores.overall || 0

        const strengths = []
        const weaknesses = []
        const suggestions = []

        if (interviews && interviews.length >= 5) {
            strengths.push('Consistent interview practice showing commitment to improvement')
        }

        if (overallScore >= 75) {
            strengths.push('Strong overall performance across practice sessions')
        } else if (overallScore < 60) {
            weaknesses.push('Overall performance indicates significant room for improvement')
            suggestions.push('Focus on fundamental interview skills through regular practice')
        }

        if (peerFeedbackSummary.averageScores.communication < 70) {
            weaknesses.push('Communication skills need development based on peer feedback')
            suggestions.push('Practice articulating thoughts clearly in mock interviews')
        }

        if (interviews && interviews.length < 3) {
            suggestions.push('Complete more practice interviews to build comprehensive feedback baseline')
        }

        return {
            overallScore: Math.round(overallScore),
            strengths: strengths.length > 0 ? strengths : ['Begin interview practice to establish baseline'],
            weaknesses: weaknesses.length > 0 ? weaknesses : ['Insufficient data for detailed analysis'],
            suggestions: suggestions.length > 0 ? suggestions : ['Start with 3-5 practice interviews to gather data'],
            skillBreakdown: {
                technical: {
                    score: peerFeedbackSummary.averageScores.technical || 0,
                    analysis: 'Limited data available'
                },
                communication: {
                    score: peerFeedbackSummary.averageScores.communication || 0,
                    analysis: 'Limited data available'
                },
                problemSolving: {
                    score: peerFeedbackSummary.averageScores.problemSolving || 0,
                    analysis: 'Limited data available'
                }
            },
            interviewCount: interviews?.length || 0,
            peerMeetingCount: peerScores?.length || 0,
            averageInterviewScore: interviewSummary.averageScore,
            averagePeerScore: peerFeedbackSummary.averageScores.overall
        }
    }
}

export default new ResumeService()


