import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { BarChart3, Users, FileText, Target, TrendingUp, Calendar, Sparkles, Award, Clock } from 'lucide-react'

export default function DashboardPage() {
    const [stats, setStats] = useState({
        totalInterviews: 0,
        averageScore: 0,
        totalPractice: 0,
        improvementRate: 0,
        thisMonth: 0,
        recentImprovement: 0
    })

    const [recentInterviews, setRecentInterviews] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadDashboardData()
    }, [])

    const loadDashboardData = async () => {
        try {
            // Fetch all user's interview history
            const { data: allData } = await supabase
                .from('interviews')
                .select('*')
                .order('created_at', { ascending: false })

            // Fetch recent 5 for display
            const { data: recentData } = await supabase
                .from('interviews')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(5)

            if (allData && recentData) {
                setRecentInterviews(recentData)

                // Calculate comprehensive stats
                const totalInterviews = allData.length
                const completedInterviews = allData.filter(i => i.completed)
                const averageScore = completedInterviews.length > 0
                    ? Math.round(completedInterviews.reduce((sum, interview) => sum + (interview.overall_score || 0), 0) / completedInterviews.length)
                    : 0

                // Calculate this month's interviews
                const now = new Date()
                const thisMonth = allData.filter(i => {
                    const date = new Date(i.created_at)
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                }).length

                // Calculate improvement rate (compare last 3 vs previous 3)
                const completedSorted = completedInterviews.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                const lastThree = completedSorted.slice(0, 3)
                const previousThree = completedSorted.slice(3, 6)

                let improvementRate = 0
                if (previousThree.length > 0) {
                    const lastAvg = lastThree.reduce((sum, i) => sum + (i.overall_score || 0), 0) / lastThree.length
                    const prevAvg = previousThree.reduce((sum, i) => sum + (i.overall_score || 0), 0) / previousThree.length
                    improvementRate = Math.round(((lastAvg - prevAvg) / prevAvg) * 100)
                }

                setStats({
                    totalInterviews,
                    averageScore,
                    totalPractice: totalInterviews,
                    improvementRate,
                    thisMonth,
                    recentImprovement: thisMonth
                })
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-950">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                    <div className="text-slate-300 text-lg">Loading your dashboard...</div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-600/20 rounded-lg border border-purple-600/30">
                            <Sparkles className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-semibold text-slate-100">
                                Dashboard
                            </h1>
                        </div>
                    </div>
                    <p className="text-slate-500 text-sm ml-11">Track your interview practice and progress</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-5 hover:border-slate-700 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center border border-purple-600/30">
                                <BarChart3 className="w-5 h-5 text-purple-400" />
                            </div>
                            <span className={`text-xs font-medium ${stats.improvementRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {stats.improvementRate >= 0 ? '+' : ''}{stats.improvementRate}%
                            </span>
                        </div>
                        <h3 className="text-2xl font-semibold mb-1 text-slate-100">{stats.totalInterviews}</h3>
                        <p className="text-slate-500 text-xs">Total Interviews</p>
                        <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 rounded-full" style={{ width: `${Math.min(100, (stats.totalInterviews / 50) * 100)}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-5 hover:border-slate-700 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center border border-blue-600/30">
                                <Award className="w-5 h-5 text-blue-400" />
                            </div>
                            <span className="text-emerald-400 text-xs font-medium">Latest</span>
                        </div>
                        <h3 className="text-2xl font-semibold mb-1 text-slate-100">{stats.averageScore}%</h3>
                        <p className="text-slate-500 text-xs">Average Score</p>
                        <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${stats.averageScore}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-5 hover:border-slate-700 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-emerald-600/20 rounded-lg flex items-center justify-center border border-emerald-600/30">
                                <Clock className="w-5 h-5 text-emerald-400" />
                            </div>
                            <span className="text-emerald-400 text-xs font-medium">✓ Active</span>
                        </div>
                        <h3 className="text-2xl font-semibold mb-1 text-slate-100">{stats.thisMonth}</h3>
                        <p className="text-slate-500 text-xs">This Month</p>
                        <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, (stats.thisMonth / 10) * 100)}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-5 hover:border-slate-700 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-yellow-600/20 rounded-lg flex items-center justify-center border border-yellow-600/30">
                                <TrendingUp className="w-5 h-5 text-yellow-400" />
                            </div>
                            <span className="text-emerald-400 text-xs font-medium">↑ Trend</span>
                        </div>
                        <h3 className="text-2xl font-semibold mb-1 text-slate-100">{stats.improvementRate >= 0 ? '+' : ''}{stats.improvementRate}%</h3>
                        <p className="text-slate-500 text-xs">Growth Rate</p>
                        <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${Math.abs(stats.improvementRate)}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-slate-200">
                        <Target className="w-5 h-5 text-purple-400" />
                        Quick Actions
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Link
                            to="/interview/setup"
                            className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6 hover:border-purple-600/50 transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center border border-purple-600/30 group-hover:bg-purple-600/30 transition-colors">
                                    <Target className="w-6 h-6 text-purple-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold mb-1 text-slate-100">Start Interview</h3>
                                    <p className="text-slate-500 text-sm">Practice with AI interviewer</p>
                                </div>
                            </div>
                        </Link>

                        <Link
                            to="/peer-search"
                            className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6 hover:border-blue-600/50 transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center border border-blue-600/30 group-hover:bg-blue-600/30 transition-colors">
                                    <Users className="w-6 h-6 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold mb-1 text-slate-100">Peer Practice</h3>
                                    <p className="text-slate-500 text-sm">Connect with others</p>
                                </div>
                            </div>
                        </Link>

                        <Link
                            to="/resume-analyzer"
                            className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6 hover:border-emerald-600/50 transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-emerald-600/20 rounded-lg flex items-center justify-center border border-emerald-600/30 group-hover:bg-emerald-600/30 transition-colors">
                                    <FileText className="w-6 h-6 text-emerald-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold mb-1 text-slate-100">Analyze Resume</h3>
                                    <p className="text-slate-500 text-sm">Get improvement suggestions</p>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Recent Interviews */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold flex items-center gap-2 text-slate-200">
                            <Calendar className="w-5 h-5 text-purple-400" />
                            Recent Interviews
                        </h2>
                        <Link to="/analytics" className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-sm font-medium transition-all">
                            View All <span>→</span>
                        </Link>
                    </div>

                    {recentInterviews.length === 0 ? (
                        <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-12 text-center">
                            <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-600/30">
                                <FileText className="w-8 h-8 text-purple-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-100 mb-2">No interviews yet</h3>
                            <p className="text-slate-500 text-sm mb-6">Start practicing to see your progress here</p>
                            <Link
                                to="/interview/setup"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-medium text-sm"
                            >
                                Start Your First Interview
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-900/80 border-b border-slate-800">
                                        <tr>
                                            <th className="text-left p-3 text-slate-400 font-medium text-xs">Date</th>
                                            <th className="text-left p-3 text-slate-400 font-medium text-xs">Position</th>
                                            <th className="text-left p-3 text-slate-400 font-medium text-xs">Company</th>
                                            <th className="text-left p-3 text-slate-400 font-medium text-xs">Score</th>
                                            <th className="text-left p-3 text-slate-400 font-medium text-xs">Status</th>
                                            <th className="text-left p-3 text-slate-400 font-medium text-xs">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentInterviews.map((interview, index) => (
                                            <tr key={index} className="border-b border-slate-800 hover:bg-slate-900/30 transition-colors">
                                                <td className="p-3 text-slate-400 text-sm">{new Date(interview.created_at).toLocaleDateString()}</td>
                                                <td className="p-3 font-medium text-slate-200 text-sm">{interview.job_title || 'N/A'}</td>
                                                <td className="p-3 text-slate-500 text-sm">{interview.company_name || 'N/A'}</td>
                                                <td className="p-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`font-semibold text-sm ${interview.overall_score >= 80 ? 'text-emerald-400' :
                                                            interview.overall_score >= 60 ? 'text-yellow-400' :
                                                                'text-red-400'
                                                            }`}>
                                                            {interview.overall_score || 0}%
                                                        </span>
                                                        <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                            <div className={`h-full ${interview.overall_score >= 80 ? 'bg-emerald-500' :
                                                                interview.overall_score >= 60 ? 'bg-yellow-500' :
                                                                    'bg-red-500'
                                                                }`} style={{ width: `${interview.overall_score || 0}%` }}></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-1 rounded text-xs font-medium ${interview.completed
                                                        ? 'bg-emerald-500/20 text-emerald-400'
                                                        : 'bg-yellow-500/20 text-yellow-400'
                                                        }`}>
                                                        {interview.completed ? '✓ Completed' : '⏳ In Progress'}
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    <Link
                                                        to={`/interview/${interview.id}/details`}
                                                        className="text-purple-400 hover:text-purple-300 font-medium text-sm transition-colors"
                                                    >
                                                        View →
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

