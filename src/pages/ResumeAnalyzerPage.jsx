import { useState, useEffect } from 'react'
import { FileText, CheckCircle, AlertCircle, TrendingUp, Award, FileCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function ResumeAnalyzerPage() {
    const [analysis, setAnalysis] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [hasResume, setHasResume] = useState(false)
    const [resumeUrl, setResumeUrl] = useState(null)

    useEffect(() => {
        checkForResume()
    }, [])

    const checkForResume = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Check if user has a resume in their interviews
            const { data: interview } = await supabase
                .from('interviews')
                .select('resume_url, link_to_resume')
                .eq('user_id', user.id)
                .or('resume_url.not.is.null,link_to_resume.not.is.null')
                .order('created_at', { ascending: false })
                .limit(1)
                .single()

            if (interview && (interview.resume_url || interview.link_to_resume)) {
                setHasResume(true)
                setResumeUrl(interview.resume_url || interview.link_to_resume)
            }
        } catch (error) {
            console.error('Error checking for resume:', error)
        }
    }

    const handleAnalyze = async () => {
        setLoading(true)
        setError(null)

        try {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                setError('Please log in to analyze your resume')
                setLoading(false)
                return
            }

            const response = await fetch(`${API_URL}/api/resume/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    resumeText: null,
                    jobDescription: null
                })
            })

            const result = await response.json()

            if (result.success) {
                setAnalysis(result.data)
            } else {
                setError(result.error || 'Failed to analyze resume')
            }
        } catch (err) {
            console.error('Error analyzing resume:', err)
            setError('Failed to analyze resume. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 text-white p-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl">
                            <FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                                Resume Analyzer
                            </h1>
                        </div>
                    </div>
                    <p className="text-slate-400 ml-14">Get AI-powered feedback on your resume</p>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-8 mb-8 border border-slate-700 shadow-xl">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Award className="w-5 h-5 text-green-400" />
                        Resume Performance Analysis
                    </h2>

                    <p className="text-slate-300 mb-6">
                        Get personalized feedback on your resume based on your actual interview performance and peer meeting scores.
                        This analysis combines insights from your AI interview history and feedback from peer practice sessions.
                    </p>

                    {hasResume && (
                        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
                            <FileCheck className="w-5 h-5 text-green-400 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-green-400 font-medium text-sm">Resume Found</p>
                                <p className="text-slate-400 text-xs">Using resume from your most recent interview</p>
                            </div>
                        </div>
                    )}

                    {!hasResume && (
                        <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-yellow-400 font-medium text-sm">No Resume Found</p>
                                <p className="text-slate-400 text-xs">Analysis will be based on interview performance only. Upload a resume in your next interview setup.</p>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={handleAnalyze}
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-2xl hover:shadow-green-500/50 transition-all disabled:opacity-50 font-semibold text-lg group disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                                Analyzing Your Performance...
                            </span>
                        ) : (
                            'Analyze Based on Interview History'
                        )}
                    </button>
                    {error && (
                        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}
                </div>

                {analysis && (
                    <div className="space-y-6 animate-fadeIn">
                        {/* Overall Score */}
                        <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700 shadow-xl">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <Award className="w-6 h-6 text-green-400" />
                                Overall Performance Score
                            </h2>
                            <div className="flex items-center gap-6">
                                <div className="text-6xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                                    {analysis.overallScore}%
                                </div>
                                <div className="flex-1">
                                    <div className="h-6 bg-slate-700 rounded-full overflow-hidden shadow-inner">
                                        <div
                                            className="h-full bg-gradient-to-r from-green-600 to-emerald-600 rounded-full transition-all duration-500"
                                            style={{ width: `${analysis.overallScore || 0}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-slate-400 mt-2">Based on {analysis.interviewCount || 0} interviews and {analysis.peerMeetingCount || 0} peer meetings</p>
                                    {analysis.averageInterviewScore && (
                                        <p className="text-slate-500 text-sm mt-1">Avg Interview Score: {analysis.averageInterviewScore}%</p>
                                    )}
                                    {analysis.averagePeerScore && (
                                        <p className="text-slate-500 text-sm mt-1">Avg Peer Score: {analysis.averagePeerScore}%</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Strengths */}
                        <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-8 border border-green-500/20 shadow-xl">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <CheckCircle className="w-6 h-6 text-green-400" />
                                Strengths
                            </h2>
                            <ul className="space-y-3">
                                {(analysis.strengths || []).map((strength, index) => (
                                    <li
                                        key={index}
                                        className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20"
                                    >
                                        <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                                        <span className="text-white font-medium">{strength}</span>
                                    </li>
                                ))}
                                {(!analysis.strengths || analysis.strengths.length === 0) && (
                                    <li className="text-slate-400 text-sm">
                                        No explicit strengths detected yet. Run more interviews and peer sessions to build a clearer picture.
                                    </li>
                                )}
                            </ul>
                        </div>

                        {/* Weaknesses */}
                        <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-8 border border-yellow-500/20 shadow-xl">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <AlertCircle className="w-6 h-6 text-yellow-400" />
                                Areas for Improvement
                            </h2>
                            <ul className="space-y-3">
                                {(analysis.weaknesses || []).map((weakness, index) => (
                                    <li
                                        key={index}
                                        className="flex items-center gap-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20"
                                    >
                                        <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                                        <span className="text-white font-medium">{weakness}</span>
                                    </li>
                                ))}
                                {(!analysis.weaknesses || analysis.weaknesses.length === 0) && (
                                    <li className="text-slate-400 text-sm">
                                        No clear weaknesses highlighted yet. Use more practice sessions to uncover specific focus areas.
                                    </li>
                                )}
                            </ul>
                        </div>

                        {/* Suggestions */}
                        <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-8 border border-blue-500/20 shadow-xl">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <TrendingUp className="w-6 h-6 text-blue-400" />
                                Recommendations
                            </h2>
                            <ul className="space-y-4">
                                {(analysis.suggestions || []).map((suggestion, index) => (
                                    <li
                                        key={index}
                                        className="flex items-start gap-3 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20"
                                    >
                                        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center font-bold text-sm text-white flex-shrink-0">
                                            {index + 1}
                                        </span>
                                        <span className="text-white font-medium">{suggestion}</span>
                                    </li>
                                ))}
                                {(!analysis.suggestions || analysis.suggestions.length === 0) && (
                                    <li className="text-slate-400 text-sm">
                                        No specific recommendations yet. Once enough history is available, AI will suggest targeted next steps.
                                    </li>
                                )}
                            </ul>
                        </div>

                        {/* Skill breakdown (technical, communication, problem-solving, soft skills) */}
                        {analysis.skillBreakdown && (
                            <div className="bg-gradient-to-br from-slate-800 to-slate-900/60 backdrop-blur-xl rounded-2xl p-8 border border-slate-700 shadow-xl">
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                    <TrendingUp className="w-6 h-6 text-emerald-400" />
                                    Skill Breakdown
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {['technical', 'communication', 'problemSolving', 'softSkills'].map((key) => {
                                        const block = analysis.skillBreakdown[key] || {}
                                        const labelMap = {
                                            technical: 'Technical',
                                            communication: 'Communication',
                                            problemSolving: 'Problem Solving',
                                            softSkills: 'Soft Skills'
                                        }
                                        return (
                                            <div
                                                key={key}
                                                className="p-4 rounded-xl bg-slate-900/70 border border-slate-700/80"
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <p className="text-sm font-semibold text-slate-100">
                                                        {labelMap[key]}
                                                    </p>
                                                    <span className="text-sm font-bold text-emerald-400">
                                                        {block.score != null ? block.score : 0}%
                                                    </span>
                                                </div>
                                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-2">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-emerald-500 to-green-500 rounded-full"
                                                        style={{ width: `${block.score || 0}%` }}
                                                    />
                                                </div>
                                                <p className="text-xs text-slate-400">
                                                    {block.analysis || 'No detailed analysis available yet.'}
                                                </p>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Gap analysis + resume recommendations + interview prep */}
                        {(analysis.gapAnalysis ||
                            (analysis.resumeRecommendations && analysis.resumeRecommendations.length) ||
                            (analysis.interviewPreparation && analysis.interviewPreparation.length) ||
                            analysis.careerTrajectory) && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {analysis.gapAnalysis && (
                                        <div className="bg-gradient-to-br from-slate-800 to-slate-900/60 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20 shadow-xl">
                                            <h3 className="text-xl font-semibold mb-4 text-slate-50">Gap Analysis</h3>
                                            <div className="space-y-3 text-sm">
                                                {Array.isArray(analysis.gapAnalysis.missingSkills) &&
                                                    analysis.gapAnalysis.missingSkills.length > 0 && (
                                                        <div>
                                                            <p className="text-slate-300 font-medium mb-1">
                                                                Missing Skills
                                                            </p>
                                                            <ul className="list-disc list-inside text-slate-400">
                                                                {analysis.gapAnalysis.missingSkills.map((s, i) => (
                                                                    <li key={i}>{s}</li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}
                                                {Array.isArray(analysis.gapAnalysis.underemphasizedStrengths) &&
                                                    analysis.gapAnalysis.underemphasizedStrengths.length > 0 && (
                                                        <div className="mt-3">
                                                            <p className="text-slate-300 font-medium mb-1">
                                                                Under-emphasized Strengths
                                                            </p>
                                                            <ul className="list-disc list-inside text-slate-400">
                                                                {analysis.gapAnalysis.underemphasizedStrengths.map(
                                                                    (s, i) => (
                                                                        <li key={i}>{s}</li>
                                                                    )
                                                                )}
                                                            </ul>
                                                        </div>
                                                    )}
                                                {Array.isArray(analysis.gapAnalysis.experienceGaps) &&
                                                    analysis.gapAnalysis.experienceGaps.length > 0 && (
                                                        <div className="mt-3">
                                                            <p className="text-slate-300 font-medium mb-1">
                                                                Experience Gaps
                                                            </p>
                                                            <ul className="list-disc list-inside text-slate-400">
                                                                {analysis.gapAnalysis.experienceGaps.map((s, i) => (
                                                                    <li key={i}>{s}</li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}
                                            </div>
                                        </div>
                                    )}

                                    {(analysis.resumeRecommendations &&
                                        analysis.resumeRecommendations.length > 0) && (
                                            <div className="bg-gradient-to-br from-slate-800 to-slate-900/60 backdrop-blur-xl rounded-2xl p-6 border border-green-500/20 shadow-xl">
                                                <h3 className="text-xl font-semibold mb-4 text-slate-50">
                                                    Resume Recommendations
                                                </h3>
                                                <ul className="space-y-2 text-sm text-slate-300">
                                                    {analysis.resumeRecommendations.map((rec, i) => (
                                                        <li key={i} className="flex gap-2">
                                                            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-green-400 shrink-0" />
                                                            <span>{rec}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                    {((analysis.interviewPreparation && analysis.interviewPreparation.length > 0) ||
                                        analysis.careerTrajectory) && (
                                            <div className="bg-gradient-to-br from-slate-800 to-slate-900/60 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/20 shadow-xl">
                                                <h3 className="text-xl font-semibold mb-4 text-slate-50">
                                                    Interview Prep & Trajectory
                                                </h3>
                                                {analysis.interviewPreparation &&
                                                    analysis.interviewPreparation.length > 0 && (
                                                        <div className="mb-4">
                                                            <p className="text-slate-300 font-medium mb-1">
                                                                Focus Areas
                                                            </p>
                                                            <ul className="list-disc list-inside text-sm text-slate-400">
                                                                {analysis.interviewPreparation.map((item, i) => (
                                                                    <li key={i}>{item}</li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}
                                                {analysis.careerTrajectory && (
                                                    <div className="text-sm text-slate-300">
                                                        <p className="text-slate-300 font-medium mb-1">
                                                            Career Trajectory
                                                        </p>
                                                        <p className="text-slate-400">{analysis.careerTrajectory}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                </div>
                            )}
                    </div>
                )}
            </div>
        </div>
    )
}

