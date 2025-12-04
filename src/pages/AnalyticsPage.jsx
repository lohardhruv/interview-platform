import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { BarChart3, TrendingUp, Target, Calendar, Award, TrendingDown, Sparkles, Clock } from 'lucide-react'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
)

export default function AnalyticsPage() {
    const [stats, setStats] = useState({
        totalInterviews: 0,
        averageScore: 0,
        technicalSkills: {},
        softSkills: {},
        thisMonth: 0,
        improvementRate: 0
    })
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [chartData, setChartData] = useState({
        scoreTrend: null,
        monthlyInterviews: null,
        scoreDistribution: null
    })

    useEffect(() => {
        loadAnalytics()
    }, [])

    const loadAnalytics = async () => {
        try {
            const { data } = await supabase
                .from('interviews')
                .select('*')
                .order('created_at', { ascending: false })

            if (data) {
                setHistory(data)
                const completedInterviews = data.filter(i => i.completed)

                const totalInterviews = data.length
                const averageScore = completedInterviews.length > 0
                    ? Math.round(completedInterviews.reduce((sum, interview) => sum + (interview.overall_score || 0), 0) / completedInterviews.length)
                    : 0

                // Calculate this month
                const now = new Date()
                const thisMonth = data.filter(i => {
                    const date = new Date(i.created_at)
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                }).length

                // Calculate improvement rate
                const completedSorted = completedInterviews.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                const lastThree = completedSorted.slice(0, 3)
                const previousThree = completedSorted.slice(3, 6)

                let improvementRate = 0
                if (previousThree.length > 0) {
                    const lastAvg = lastThree.reduce((sum, i) => sum + (i.overall_score || 0), 0) / lastThree.length
                    const prevAvg = previousThree.reduce((sum, i) => sum + (i.overall_score || 0), 0) / previousThree.length
                    improvementRate = Math.round(((lastAvg - prevAvg) / prevAvg) * 100)
                }

                // Prepare chart data
                prepareChartData(completedSorted, data)

                setStats({
                    totalInterviews,
                    averageScore,
                    thisMonth,
                    improvementRate,
                    technicalSkills: {},
                    softSkills: {}
                })
            }
        } catch (error) {
            console.error('Error loading analytics:', error)
        } finally {
            setLoading(false)
        }
    }

    const prepareChartData = (completedInterviews, allInterviews) => {
        // Score Trend Chart (Line Chart)
        const sortedByDate = [...completedInterviews].sort((a, b) => 
            new Date(a.created_at) - new Date(b.created_at)
        )
        const scoreTrendData = {
            labels: sortedByDate.map(i => {
                const date = new Date(i.created_at)
                return `${date.getMonth() + 1}/${date.getDate()}`
            }),
            datasets: [{
                label: 'Score',
                data: sortedByDate.map(i => i.overall_score || 0),
                borderColor: 'rgb(147, 51, 234)',
                backgroundColor: 'rgba(147, 51, 234, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: 'rgb(147, 51, 234)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        }

        // Monthly Interviews Chart (Bar Chart)
        const monthlyData = {}
        allInterviews.forEach(interview => {
            const date = new Date(interview.created_at)
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1
        })
        const sortedMonths = Object.keys(monthlyData).sort()
        const monthlyInterviewsData = {
            labels: sortedMonths.map(m => {
                const [year, month] = m.split('-')
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                return `${monthNames[parseInt(month) - 1]} ${year}`
            }),
            datasets: [{
                label: 'Interviews',
                data: sortedMonths.map(m => monthlyData[m]),
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 1
            }]
        }

        // Score Distribution (Doughnut Chart)
        const scoreRanges = {
            'Excellent (80-100)': 0,
            'Good (60-79)': 0,
            'Needs Improvement (0-59)': 0
        }
        completedInterviews.forEach(i => {
            const score = i.overall_score || 0
            if (score >= 80) scoreRanges['Excellent (80-100)']++
            else if (score >= 60) scoreRanges['Good (60-79)']++
            else scoreRanges['Needs Improvement (0-59)']++
        })
        const scoreDistributionData = {
            labels: Object.keys(scoreRanges),
            datasets: [{
                data: Object.values(scoreRanges),
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(234, 179, 8, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    'rgb(34, 197, 94)',
                    'rgb(234, 179, 8)',
                    'rgb(239, 68, 68)'
                ],
                borderWidth: 2
            }]
        }

        setChartData({
            scoreTrend: scoreTrendData,
            monthlyInterviews: monthlyInterviewsData,
            scoreDistribution: scoreDistributionData
        })
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                    <div className="text-white text-lg">Loading analytics...</div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 text-white p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl">
                            <BarChart3 className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                Analytics Dashboard
                            </h1>
                        </div>
                    </div>
                    <p className="text-slate-400 ml-14">Detailed insights into your interview performance</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-xl flex items-center justify-center">
                                <BarChart3 className="w-7 h-7 text-purple-400" />
                            </div>
                            <Clock className="w-5 h-5 text-slate-400" />
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.totalInterviews}</h3>
                        <p className="text-slate-400 text-sm">Total Interviews</p>
                        <div className="mt-3 h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full" style={{ width: `${Math.min(100, (stats.totalInterviews / 50) * 100)}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/20 hover:border-blue-500/40 transition-all shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl flex items-center justify-center">
                                <Award className="w-7 h-7 text-blue-400" />
                            </div>
                            <TrendingUp className="w-5 h-5 text-green-400" />
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.averageScore}%</h3>
                        <p className="text-slate-400 text-sm">Average Score</p>
                        <div className="mt-3 h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full" style={{ width: `${stats.averageScore}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-green-500/20 hover:border-green-500/40 transition-all shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-xl flex items-center justify-center">
                                <Target className="w-7 h-7 text-green-400" />
                            </div>
                            <span className={`text-sm font-semibold ${stats.improvementRate >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {stats.improvementRate >= 0 ? '+' : ''}{stats.improvementRate}%
                            </span>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.improvementRate}%</h3>
                        <p className="text-slate-400 text-sm">Improvement Rate</p>
                        <div className="mt-3 h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full" style={{ width: `${Math.abs(stats.improvementRate)}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/20 hover:border-yellow-500/40 transition-all shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-xl flex items-center justify-center">
                                <Calendar className="w-7 h-7 text-yellow-400" />
                            </div>
                            <Sparkles className="w-5 h-5 text-yellow-400" />
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.thisMonth}</h3>
                        <p className="text-slate-400 text-sm">This Month</p>
                        <div className="mt-3 h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full" style={{ width: `${Math.min(100, (stats.thisMonth / 10) * 100)}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                {history.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Score Trend Chart */}
                        {chartData.scoreTrend && chartData.scoreTrend.labels.length > 0 && (
                            <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700 shadow-xl">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                                    <TrendingUp className="w-5 h-5 text-purple-400" />
                                    Score Trend Over Time
                                </h2>
                                <div className="h-64">
                                    <Line
                                        data={chartData.scoreTrend}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: {
                                                    display: false
                                                },
                                                tooltip: {
                                                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                    titleColor: '#fff',
                                                    bodyColor: '#fff',
                                                    borderColor: 'rgb(147, 51, 234)',
                                                    borderWidth: 1
                                                }
                                            },
                                            scales: {
                                                y: {
                                                    beginAtZero: true,
                                                    max: 100,
                                                    ticks: {
                                                        color: '#94a3b8'
                                                    },
                                                    grid: {
                                                        color: 'rgba(148, 163, 184, 0.1)'
                                                    }
                                                },
                                                x: {
                                                    ticks: {
                                                        color: '#94a3b8'
                                                    },
                                                    grid: {
                                                        color: 'rgba(148, 163, 184, 0.1)'
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Monthly Interviews Chart */}
                        {chartData.monthlyInterviews && chartData.monthlyInterviews.labels.length > 0 && (
                            <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700 shadow-xl">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                                    <Calendar className="w-5 h-5 text-blue-400" />
                                    Interviews Per Month
                                </h2>
                                <div className="h-64">
                                    <Bar
                                        data={chartData.monthlyInterviews}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: {
                                                    display: false
                                                },
                                                tooltip: {
                                                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                    titleColor: '#fff',
                                                    bodyColor: '#fff',
                                                    borderColor: 'rgb(59, 130, 246)',
                                                    borderWidth: 1
                                                }
                                            },
                                            scales: {
                                                y: {
                                                    beginAtZero: true,
                                                    ticks: {
                                                        stepSize: 1,
                                                        color: '#94a3b8'
                                                    },
                                                    grid: {
                                                        color: 'rgba(148, 163, 184, 0.1)'
                                                    }
                                                },
                                                x: {
                                                    ticks: {
                                                        color: '#94a3b8'
                                                    },
                                                    grid: {
                                                        display: false
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Score Distribution Chart */}
                        {chartData.scoreDistribution && (
                            <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700 shadow-xl lg:col-span-2">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                                    <Award className="w-5 h-5 text-yellow-400" />
                                    Score Distribution
                                </h2>
                                <div className="h-64 flex items-center justify-center">
                                    <Doughnut
                                        data={chartData.scoreDistribution}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: {
                                                    position: 'right',
                                                    labels: {
                                                        color: '#94a3b8',
                                                        padding: 15,
                                                        font: {
                                                            size: 14
                                                        }
                                                    }
                                                },
                                                tooltip: {
                                                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                    titleColor: '#fff',
                                                    bodyColor: '#fff',
                                                    borderWidth: 1
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Interview History */}
                <div className="bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700 shadow-xl">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Clock className="w-6 h-6 text-purple-400" />
                        Interview History
                    </h2>

                    {history.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <BarChart3 className="w-10 h-10 text-purple-400" />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">No interviews yet</h3>
                            <p className="text-slate-400">Complete your first interview to see analytics here</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-slate-700 to-slate-800">
                                    <tr>
                                        <th className="text-left p-4 text-slate-300 font-semibold">Date</th>
                                        <th className="text-left p-4 text-slate-300 font-semibold">Position</th>
                                        <th className="text-left p-4 text-slate-300 font-semibold">Company</th>
                                        <th className="text-left p-4 text-slate-300 font-semibold">Score</th>
                                        <th className="text-left p-4 text-slate-300 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.map((interview, index) => (
                                        <tr key={index} className="border-t border-slate-700 hover:bg-slate-700/30 transition-colors">
                                            <td className="p-4 text-slate-300">{new Date(interview.created_at).toLocaleDateString()}</td>
                                            <td className="p-4 font-medium">{interview.job_title || 'N/A'}</td>
                                            <td className="p-4 text-slate-400">{interview.company_name || 'N/A'}</td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <span className={`font-bold text-lg ${interview.overall_score >= 80 ? 'text-green-400' :
                                                        interview.overall_score >= 60 ? 'text-yellow-400' :
                                                            'text-red-400'
                                                        }`}>
                                                        {interview.overall_score || 0}%
                                                    </span>
                                                    <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                                                        <div className={`h-full ${interview.overall_score >= 80 ? 'bg-green-500' :
                                                                interview.overall_score >= 60 ? 'bg-yellow-500' :
                                                                    'bg-red-500'
                                                            }`} style={{ width: `${interview.overall_score || 0}%` }}></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${interview.completed
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : 'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    {interview.completed ? '✓ Completed' : '⏳ In Progress'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

