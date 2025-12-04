import { supabase } from '../config/database.js'

class AnalyticsService {
    async getUserAnalytics(userId) {
        const { data: interviews, error } = await supabase
            .from('interviews')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        if (error) throw error

        if (interviews.length === 0) {
            return {
                totalInterviews: 0,
                averageScore: 0,
                improvementRate: 0,
                technicalSkills: {},
                softSkills: {},
                history: []
            }
        }

        // Calculate statistics
        const totalInterviews = interviews.length
        const averageScore = Math.round(
            interviews.reduce((sum, i) => sum + (i.overall_score || 0), 0) / totalInterviews
        )

        // Get technical and soft skills averages
        const technicalSkills = this.calculateAverageSkills(interviews, 'technical')
        const softSkills = this.calculateAverageSkills(interviews, 'soft')

        // Calculate improvement rate
        const recentInterviews = interviews.slice(0, 5)
        const olderInterviews = interviews.slice(5, 10)
        const improvementRate = this.calculateImprovementRate(recentInterviews, olderInterviews)

        return {
            totalInterviews,
            averageScore,
            improvementRate,
            technicalSkills,
            softSkills,
            history: interviews
        }
    }

    calculateAverageSkills(interviews, type) {
        const skills = interviews
            .map(i => i.feedback_scores?.[type] || {})
            .filter(Boolean)

        if (skills.length === 0) {
            return {
                problemSolving: 0,
                technicalKnowledge: 0,
                codeQuality: 0,
                architecture: 0,
                testing: 0
            }
        }

        return {
            problemSolving: this.getAverage(skills, 'problemSolving'),
            technicalKnowledge: this.getAverage(skills, 'technicalKnowledge'),
            codeQuality: this.getAverage(skills, 'codeQuality'),
            architecture: this.getAverage(skills, 'architecture'),
            testing: this.getAverage(skills, 'testing')
        }
    }

    getAverage(skills, skillName) {
        const values = skills.map(s => s[skillName]).filter(v => v !== undefined)
        return values.length > 0
            ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
            : 0
    }

    calculateImprovementRate(recent, older) {
        if (older.length === 0) return 0

        const recentAvg = recent.reduce((sum, i) => sum + (i.overall_score || 0), 0) / recent.length
        const olderAvg = older.reduce((sum, i) => sum + (i.overall_score || 0), 0) / older.length

        return Math.round(((recentAvg - olderAvg) / olderAvg) * 100)
    }
}

export default new AnalyticsService()


