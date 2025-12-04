import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import { ArrowLeft, Award, Clock } from 'lucide-react'

export default function InterviewDetailPage() {
    const { id } = useParams()
    const [interview, setInterview] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const loadInterview = async () => {
            try {
                const { data, error } = await supabase
                    .from('interviews')
                    .select('*')
                    .eq('id', id)
                    .single()

                if (error) {
                    console.error('Error loading interview details:', error)
                    setError('Unable to load interview details.')
                    return
                }

                setInterview(data)
            } catch (err) {
                console.error('Unexpected error loading interview details:', err)
                setError('Unexpected error loading interview details.')
            } finally {
                setLoading(false)
            }
        }

        if (id) {
            loadInterview()
        }
    }, [id])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-950">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                    <div className="text-slate-300 text-lg">Loading interview details...</div>
                </div>
            </div>
        )
    }

    if (error || !interview) {
        return (
            <div className="min-h-screen bg-slate-950 text-white p-8">
                <div className="max-w-4xl mx-auto">
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to dashboard
                    </Link>
                    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
                        <h1 className="text-xl font-semibold mb-2">Interview not found</h1>
                        <p className="text-slate-400 text-sm">{error || 'We could not find this interview.'}</p>
                    </div>
                </div>
            </div>
        )
    }

    const feedback = interview.feedback_scores || {}
    const suggestions = Array.isArray(feedback.suggestions) ? feedback.suggestions : []

    // Prefer the rich AI stats object if present; otherwise fall back to basic score.
    const overallStats = feedback && (feedback.technicalSkills || feedback.softSkills || feedback.overallScore)
        ? feedback
        : {
            overallScore: interview.overall_score || 0,
            technicalSkills: {},
            softSkills: {},
            questionsAnswered: feedback.questionsAnswered || 0,
            avgResponseTime: feedback.avgResponseTime || 0,
            sessionDuration: feedback.sessionDuration || ''
        }

    const createdAt = interview.created_at ? new Date(interview.created_at) : null
    const completedAt = interview.completed_at ? new Date(interview.completed_at) : null

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <Link
                            to="/dashboard"
                            className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-100 text-sm mb-3"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to dashboard
                        </Link>
                        <h1 className="text-2xl md:text-3xl font-semibold text-slate-50">
                            {interview.job_title || 'Interview'} at {interview.company_name || 'Company'}
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">
                            Interview with {interview.interviewer_name} {interview.interviewer_surname} •{' '}
                            {createdAt ? createdAt.toLocaleString() : 'Date unknown'}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${interview.completed
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                                : 'bg-yellow-500/15 text-yellow-300 border border-yellow-500/40'
                                }`}
                        >
                            {interview.completed ? '✓ Completed' : '⏳ In Progress'}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Clock className="w-4 h-4" />
                            <span>
                                {completedAt
                                    ? `Completed at ${completedAt.toLocaleTimeString()}`
                                    : 'Completion time not recorded'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* High-level score + AI summary */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center">
                                    <Award className="w-5 h-5 text-purple-300" />
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-slate-400">Overall Score</p>
                                    <p className="text-3xl font-semibold text-slate-50">
                                        {interview.overall_score ?? overallStats.overallScore ?? 0}
                                        <span className="text-base text-slate-400 ml-1">/ 100</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-3">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                                style={{
                                    width: `${Math.min(
                                        100,
                                        interview.overall_score ?? overallStats.overallScore ?? 0
                                    )}%`
                                }}
                            />
                        </div>
                        <p className="text-xs text-slate-400">
                            This score is generated by the AI based on your tone, confidence, clarity and technical
                            accuracy during the interview.
                        </p>
                    </div>

                    <div className="lg:col-span-2 bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
                        <h2 className="text-sm font-semibold text-slate-200 mb-3">AI Improvement Suggestions</h2>
                        {suggestions.length > 0 ? (
                            <ul className="space-y-2 text-sm text-slate-300">
                                {suggestions.map((s, idx) => (
                                    <li key={idx} className="flex gap-2">
                                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
                                        <span>{s}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-slate-400">
                                The AI didn’t record specific improvement tips for this session, but you can still review
                                your technical and soft skills breakdown below.
                            </p>
                        )}
                    </div>
                </div>

                {/* Detailed analytics using the same dashboard as post-interview modal */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl">
                    <AnalyticsDashboard overallStats={overallStats} />
                </div>
            </div>
        </div>
    )
}


