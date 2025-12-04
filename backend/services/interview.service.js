import { supabase } from '../config/database.js'

class InterviewService {
    async createInterview(userId, interviewData) {
        const { data, error } = await supabase
            .from('interviews')
            .insert({
                user_id: userId,
                ...interviewData
            })
            .select()
            .single()

        if (error) throw error
        return data
    }

    async getInterviewById(interviewId, userId) {
        const { data, error } = await supabase
            .from('interviews')
            .select('*')
            .eq('id', interviewId)
            .eq('user_id', userId)
            .single()

        if (error) throw error
        return data
    }

    async getUserInterviews(userId) {
        const { data, error } = await supabase
            .from('interviews')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        if (error) throw error
        return data || []
    }

    async updateInterview(interviewId, userId, updateData) {
        const { data, error } = await supabase
            .from('interviews')
            .update({
                ...updateData,
                updated_at: new Date().toISOString()
            })
            .eq('id', interviewId)
            .eq('user_id', userId)
            .select()
            .single()

        if (error) throw error
        return data
    }

    async completeInterview(interviewId, userId, finalScore) {
        return this.updateInterview(interviewId, userId, {
            completed: true,
            overall_score: finalScore,
            completed_at: new Date().toISOString()
        })
    }

    async getInterviewStats(userId) {
        const interviews = await this.getUserInterviews(userId)

        if (interviews.length === 0) {
            return {
                totalInterviews: 0,
                averageScore: 0,
                improvementRate: 0,
                thisMonth: 0
            }
        }

        const totalInterviews = interviews.length
        const averageScore = Math.round(
            interviews.reduce((sum, i) => sum + (i.overall_score || 0), 0) / totalInterviews
        )

        const completedInterviews = interviews.filter(i => i.completed)
        const thisMonth = interviews.filter(i => {
            const date = new Date(i.created_at)
            const now = new Date()
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        }).length

        return {
            totalInterviews,
            averageScore,
            improvementRate: 0, // Calculate based on trends
            thisMonth
        }
    }
}

export default new InterviewService()


