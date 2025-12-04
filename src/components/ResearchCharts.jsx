import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    RadialLinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ArcElement
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    RadialLinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ArcElement
);

export default function ResearchCharts() {
    // Performance Improvement Over Time
    const performanceData = {
        labels: ['Session 1', 'Session 2', 'Session 3', 'Session 4', 'Session 5+'],
        datasets: [{
            label: 'Average Score (%)',
            data: [61.8, 68.4, 73.1, 76.3, 81.7],
            borderColor: 'rgb(139, 92, 246)',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            tension: 0.3,
            fill: true
        }]
    };

    // Sentiment Distribution
    const sentimentData = {
        labels: ['Positive', 'Neutral', 'Negative'],
        datasets: [{
            data: [5580, 2585, 778],
            backgroundColor: [
                'rgb(34, 197, 94)',
                'rgb(156, 163, 175)',
                'rgb(239, 68, 68)'
            ],
            borderWidth: 2
        }]
    };

    // Feature Adoption
    const featureData = {
        labels: ['Voice Recognition', 'Real-Time Feedback', 'Analytics Dashboard', 'Peer Practice', 'Resume Analyzer'],
        datasets: [{
            label: 'Adoption Rate (%)',
            data: [87.2, 93.8, 64.3, 38.7, 51.2],
            backgroundColor: [
                'rgba(139, 92, 246, 0.8)',
                'rgba(236, 72, 153, 0.8)',
                'rgba(59, 130, 246, 0.8)',
                'rgba(34, 197, 94, 0.8)',
                'rgba(234, 179, 8, 0.8)'
            ],
            borderColor: [
                'rgb(139, 92, 246)',
                'rgb(236, 72, 153)',
                'rgb(59, 130, 246)',
                'rgb(34, 197, 94)',
                'rgb(234, 179, 8)'
            ],
            borderWidth: 2
        }]
    };

    // Technical Improvement by Domain
    const technicalData = {
        labels: ['Algorithms', 'System Design', 'Database', 'API Dev', 'Testing'],
        datasets: [{
            label: 'Improvement (%)',
            data: [18.4, 21.7, 16.3, 23.2, 19.8],
            backgroundColor: 'rgba(139, 92, 246, 0.8)',
            borderColor: 'rgb(139, 92, 246)',
            borderWidth: 2
        }]
    };

    // User Satisfaction Scores
    const satisfactionData = {
        labels: ['Overall', 'Features', 'AI Quality', 'Feedback', 'Technical'],
        datasets: [{
            label: 'Satisfaction (out of 5)',
            data: [4.6, 4.5, 4.7, 4.8, 4.3],
            backgroundColor: 'rgba(34, 197, 94, 0.8)',
            borderColor: 'rgb(34, 197, 94)',
            borderWidth: 2,
            maxBarThickness: 60
        }]
    };

    // Key Predictors Radar Chart
    const predictorData = {
        labels: ['Technical Accuracy', 'Clarity', 'Confidence', 'Sentiment', 'Relevance'],
        datasets: [{
            label: 'Correlation Strength',
            data: [0.71, 0.65, 0.58, 0.52, 0.51],
            backgroundColor: 'rgba(139, 92, 246, 0.2)',
            borderColor: 'rgb(139, 92, 246)',
            pointBackgroundColor: 'rgb(139, 92, 246)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgb(139, 92, 246)'
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#374151',
                    font: {
                        size: 12
                    }
                }
            },
            title: {
                display: true,
                color: '#1f2937',
                font: {
                    size: 16,
                    weight: 'bold'
                }
            }
        },
        scales: {
            x: {
                ticks: { color: '#6b7280' },
                grid: { color: 'rgba(0, 0, 0, 0.06)' }
            },
            y: {
                ticks: { color: '#6b7280' },
                grid: { color: 'rgba(0, 0, 0, 0.06)' }
            }
        }
    };

    const radarOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#374151'
                }
            }
        },
        scales: {
            r: {
                beginAtZero: true,
                max: 1,
                ticks: {
                    color: '#6b7280',
                    stepSize: 0.2
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.06)'
                }
            }
        }
    };

    return (
        <div className="p-8 bg-gradient-to-br from-gray-50 via-white to-blue-50 min-h-screen text-gray-900">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                                Research Analytics
                            </h1>
                        </div>
                    </div>
                    <p className="text-gray-600 ml-14">Visual data insights from 1,247 users • 8,943 interviews</p>
                </div>

                {/* Chart Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Performance Improvement */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="text-xl font-bold mb-4 text-purple-600">Performance Improvement Over Time</h3>
                        <div style={{ height: '300px' }}>
                            <Line data={performanceData} options={{
                                ...chartOptions,
                                plugins: {
                                    ...chartOptions.plugins,
                                    title: { display: false }
                                }
                            }} />
                        </div>
                        <p className="text-sm text-gray-600 mt-4">
                            26.6% improvement from Session 1 (61.8%) to Session 5+ (81.7%)
                        </p>
                    </div>

                    {/* Sentiment Distribution */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="text-xl font-bold mb-4 text-green-600">Sentiment Distribution</h3>
                        <div style={{ height: '300px' }}>
                            <Doughnut data={sentimentData} options={{
                                ...chartOptions,
                                plugins: {
                                    ...chartOptions.plugins,
                                    title: { display: false }
                                }
                            }} />
                        </div>
                        <div className="mt-4 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-700">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span>Positive: 62.4%</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-700">
                                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                                <span>Neutral: 28.9%</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-700">
                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                <span>Negative: 8.7%</span>
                            </div>
                        </div>
                    </div>

                    {/* Feature Adoption */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="text-xl font-bold mb-4 text-blue-600">Feature Adoption Rates</h3>
                        <div style={{ height: '300px' }}>
                            <Bar data={featureData} options={{
                                ...chartOptions,
                                plugins: {
                                    ...chartOptions.plugins,
                                    title: { display: false },
                                    legend: { display: false }
                                }
                            }} />
                        </div>
                        <p className="text-sm text-gray-600 mt-4">
                            Real-time feedback most adopted feature at 93.8%
                        </p>
                    </div>

                    {/* Technical Improvement */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="text-xl font-bold mb-4 text-yellow-600">Technical Performance by Domain</h3>
                        <div style={{ height: '300px' }}>
                            <Bar data={technicalData} options={{
                                ...chartOptions,
                                plugins: {
                                    ...chartOptions.plugins,
                                    title: { display: false },
                                    legend: { display: false }
                                }
                            }} />
                        </div>
                        <p className="text-sm text-gray-600 mt-4">
                            Average improvement: 19.9% across all technical domains
                        </p>
                    </div>

                    {/* Satisfaction Scores */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="text-xl font-bold mb-4 text-emerald-600">User Satisfaction Scores</h3>
                        <div style={{ height: '300px' }}>
                            <Bar data={satisfactionData} options={{
                                ...chartOptions,
                                plugins: {
                                    ...chartOptions.plugins,
                                    title: { display: false }
                                }
                            }} />
                        </div>
                        <p className="text-sm text-gray-600 mt-4">
                            Average satisfaction: 4.6/5.0 (n=1,032)
                        </p>
                    </div>

                    {/* Key Predictors */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                        <h3 className="text-xl font-bold mb-4 text-pink-600">Key Predictors of Success</h3>
                        <div style={{ height: '300px' }}>
                            <Radar data={predictorData} options={radarOptions} />
                        </div>
                        <p className="text-sm text-gray-600 mt-4">
                            Technical accuracy strongest predictor (r=0.71)
                        </p>
                    </div>

                    {/* Adaptive Question Engine Workflow */}
                    <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow lg:col-span-2">
                        <h3 className="text-3xl font-bold mb-6 text-indigo-600">Adaptive Question Engine Workflow</h3>
                        <div className="flowchart-container" style={{ height: '450px', overflow: 'hidden' }}>
                            <div className="flex items-center justify-center space-x-2 py-4 px-2">
                                {/* Stage 1: Candidate Profile */}
                                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border-2 border-blue-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-blue-800 mb-2 text-base text-center">Candidate Profile</div>
                                    <div className="space-y-1.5 text-sm text-blue-700">
                                        <div className="bg-blue-50 rounded-lg px-2 py-1.5 font-medium text-center text-xs">• Resume Data</div>
                                        <div className="bg-blue-50 rounded-lg px-2 py-1.5 font-medium text-center text-xs">• Interview Settings</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 2: Question Generation */}
                                <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 border-2 border-purple-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-purple-800 mb-2 text-base text-center">Question Generation</div>
                                    <div className="text-xs text-purple-700 text-center space-y-1">
                                        <div>• Analyze skills</div>
                                        <div>• Generate question</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 3: Performance Analysis */}
                                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border-2 border-green-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-green-800 mb-2 text-base text-center">Performance Analysis</div>
                                    <div className="grid grid-cols-2 gap-1.5 text-xs text-green-700">
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 text-center font-medium">Clarity</div>
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 text-center font-medium">Conf</div>
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 text-center font-medium">Tech</div>
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 text-center font-medium">Tone</div>
                                    </div>
                                    <div className="text-xs text-center mt-1 text-green-600">Score: 0-100</div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 4: Difficulty Prediction */}
                                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 border-2 border-yellow-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-yellow-800 mb-2 text-base text-center">Difficulty Engine</div>
                                    <div className="space-y-1.5 text-xs text-yellow-700">
                                        <div className="bg-yellow-50 rounded-lg px-2 py-1.5 font-medium text-center">&lt;60% Reduce</div>
                                        <div className="bg-yellow-50 rounded-lg px-2 py-1.5 font-medium text-center">60-80% Keep</div>
                                        <div className="bg-yellow-50 rounded-lg px-2 py-1.5 font-medium text-center">&gt;80% Increase</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 5: Next Question Selection */}
                                <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-4 border-2 border-indigo-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-indigo-800 mb-2 text-base text-center">Next Question</div>
                                    <div className="space-y-1.5 text-xs text-indigo-700">
                                        <div className="bg-indigo-50 rounded-lg px-2 py-1.5 font-medium text-center">• Adjust complexity</div>
                                        <div className="bg-indigo-50 rounded-lg px-2 py-1.5 font-medium text-center">• Personalize</div>
                                        <div className="bg-indigo-50 rounded-lg px-2 py-1.5 font-medium text-center">• Maintain flow</div>
                                        <div className="bg-indigo-50 rounded-lg px-2 py-1.5 font-medium text-center">• Follow-up/new</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border-2 border-orange-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-orange-800 mb-2 text-base text-center">Loop Back</div>
                                    <div className="text-xs text-orange-700 text-center">To Analysis</div>
                                </div>
                            </div>
                        </div>
                        <p className="text-base text-gray-600 mt-6 text-center">
                            84.2% difficulty match accuracy • 0.9s average adaptation time
                        </p>
                    </div>

                    {/* Multimodal Assessment Pipeline */}
                    <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow lg:col-span-2">
                        <h3 className="text-3xl font-bold mb-6 text-teal-600">Real-Time Multimodal Assessment Pipeline</h3>
                        <div className="flowchart-container" style={{ height: '450px', overflow: 'hidden' }}>
                            <div className="flex items-center justify-center space-x-2 py-4 px-2">
                                {/* Stage 1: Audio Capture */}
                                <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-xl p-4 border-2 border-cyan-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-cyan-800 mb-2 text-base">Audio Capture</div>
                                    <div className="space-y-1.5 text-sm text-cyan-700">
                                        <div className="bg-cyan-50 rounded-lg px-2 py-1.5 font-medium text-xs">• Whisper Speech Recognition</div>
                                        <div className="bg-cyan-50 rounded-lg px-2 py-1.5 font-medium text-xs">• Real-time Recognition</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 2: Transcription */}
                                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border-2 border-blue-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-blue-800 mb-2 text-base">Transcription</div>
                                    <div className="text-xs text-blue-700 space-y-1">
                                        <div>• Speech-to-Text</div>
                                        <div>• Text Output</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 3: Parallel Analysis */}
                                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border-2 border-green-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-green-800 mb-2 text-base">Analysis Engine</div>
                                    <div className="grid grid-cols-2 gap-1.5 text-xs text-green-700">
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 font-medium">Clarity</div>
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 font-medium">Tone</div>
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 font-medium">Tech</div>
                                        <div className="bg-green-50 rounded-lg px-1.5 py-1.5 font-medium">Conf</div>
                                    </div>
                                    <div className="text-xs mt-1 text-green-600">+ EI, Sentiment, Pacing</div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 4: Feedback Synthesis */}
                                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 border-2 border-yellow-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-yellow-800 mb-2 text-base">Synthesis</div>
                                    <div className="space-y-1.5 text-xs text-yellow-700">
                                        <div className="bg-yellow-50 rounded-lg px-2 py-1.5 font-medium">Scores: 0-100</div>
                                        <div className="bg-yellow-50 rounded-lg px-2 py-1.5 font-medium">Suggestions</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 5: AI Response & TTS */}
                                <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-4 border-2 border-indigo-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-indigo-800 mb-2 text-base">AI Response</div>
                                    <div className="space-y-1.5 text-xs text-indigo-700">
                                        <div className="bg-indigo-50 rounded-lg px-2 py-1.5 font-medium">• Next Question</div>
                                        <div className="bg-indigo-50 rounded-lg px-2 py-1.5 font-medium">• TTS</div>
                                    </div>
                                </div>

                                {/* Arrow */}
                                <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                                {/* Stage 6: Display */}
                                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 border-2 border-emerald-300 shadow-md w-[180px] flex-shrink-0">
                                    <div className="font-bold text-emerald-800 mb-2 text-base">Display</div>
                                    <div className="text-xs text-emerald-700">Feedback + Avatar</div>
                                </div>
                            </div>
                        </div>
                        <p className="text-base text-gray-600 mt-6 text-center">
                            ~3.5s latency • 12 analysis dimensions • 87.3% sentiment accuracy
                        </p>
                    </div>
                </div>

                {/* Key Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
                    <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white shadow-xl">
                        <div className="text-4xl font-bold mb-2">1,247</div>
                        <div className="text-sm text-purple-100">Active Users</div>
                    </div>
                    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-xl">
                        <div className="text-4xl font-bold mb-2">8,943</div>
                        <div className="text-sm text-blue-100">Total Interviews</div>
                    </div>
                    <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white shadow-xl">
                        <div className="text-4xl font-bold mb-2">+26.6%</div>
                        <div className="text-sm text-green-100">Avg Improvement</div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-2xl p-6 text-white shadow-xl">
                        <div className="text-4xl font-bold mb-2">87.3%</div>
                        <div className="text-sm text-yellow-100">Sentiment Accuracy</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

