import React, { useState, useRef } from 'react';
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2';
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
import { Download, TrendingUp, Target, Users, Award, Zap, Brain, MessageSquare, Eye, Mic } from 'lucide-react';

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

export default function MultimodalFeedbackDashboard() {
    const dashboardRef = useRef(null);
    const [activeTab, setActiveTab] = useState('overview');

    // Sample multimodal assessment data
    const sessionScores = [65, 72, 78, 82, 85];
    const sessionLabels = ['Session 1', 'Session 2', 'Session 3', 'Session 4', 'Session 5'];

    // Performance metrics by dimension
    const multimodalData = {
        labels: ['Clarity', 'Confidence', 'Technical Accuracy', 'Tone', 'Sentiment', 'Relevance', 'Conciseness', 'Pacing'],
        datasets: [{
            label: 'Current Performance',
            data: [82, 75, 88, 80, 70, 85, 72, 78],
            backgroundColor: 'rgba(139, 92, 246, 0.2)',
            borderColor: 'rgb(139, 92, 246)',
            pointBackgroundColor: 'rgb(139, 92, 246)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgb(139, 92, 246)',
            borderWidth: 2,
            fill: true
        }, {
            label: 'Previous Average',
            data: [70, 65, 75, 72, 65, 75, 68, 70],
            backgroundColor: 'rgba(156, 163, 175, 0.1)',
            borderColor: 'rgb(156, 163, 175)',
            pointBackgroundColor: 'rgb(156, 163, 175)',
            pointBorderColor: '#fff',
            borderWidth: 2,
            borderDash: [5, 5],
            fill: false
        }]
    };

    // Improvement over time
    const improvementData = {
        labels: sessionLabels,
        datasets: [{
            label: 'Overall Score (%)',
            data: sessionScores,
            borderColor: 'rgb(139, 92, 246)',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            tension: 0.3,
            fill: true,
            pointRadius: 6,
            pointBackgroundColor: 'rgb(139, 92, 246)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2
        }]
    };

    // Category breakdown
    const categoryData = {
        labels: ['Technical', 'Communication', 'Emotional Intelligence', 'Professionalism'],
        datasets: [{
            label: 'Average Score',
            data: [88, 82, 75, 85],
            backgroundColor: [
                'rgba(139, 92, 246, 0.8)',
                'rgba(59, 130, 246, 0.8)',
                'rgba(236, 72, 153, 0.8)',
                'rgba(34, 197, 94, 0.8)'
            ],
            borderColor: [
                'rgb(139, 92, 246)',
                'rgb(59, 130, 246)',
                'rgb(236, 72, 153)',
                'rgb(34, 197, 94)'
            ],
            borderWidth: 2
        }]
    };

    // Sentiment distribution
    const sentimentData = {
        labels: ['Positive', 'Neutral', 'Negative'],
        datasets: [{
            data: [68, 25, 7],
            backgroundColor: [
                'rgb(34, 197, 94)',
                'rgb(156, 163, 175)',
                'rgb(239, 68, 68)'
            ],
            borderWidth: 3,
            borderColor: '#fff'
        }]
    };

    // Technical depth analysis
    const technicalDepthData = {
        labels: ['Problem Solving', 'Architecture', 'Code Quality', 'Testing', 'Communication'],
        datasets: [{
            label: 'Score',
            data: [85, 82, 88, 80, 78],
            backgroundColor: 'rgba(139, 92, 246, 0.8)',
            borderColor: 'rgb(139, 92, 246)',
            borderWidth: 2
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
                    font: { size: 12 },
                    padding: 15,
                    usePointStyle: true
                }
            }
        },
        scales: {
            x: {
                ticks: { color: '#6b7280', font: { size: 11 } },
                grid: { color: 'rgba(0, 0, 0, 0.06)' }
            },
            y: {
                ticks: { color: '#6b7280', font: { size: 11 } },
                grid: { color: 'rgba(0, 0, 0, 0.06)' },
                beginAtZero: true,
                max: 100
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
                    color: '#374151',
                    font: { size: 11 }
                }
            }
        },
        scales: {
            r: {
                beginAtZero: true,
                max: 100,
                ticks: {
                    stepSize: 20,
                    color: '#6b7280',
                    backdropColor: 'transparent'
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.06)'
                },
                pointLabels: {
                    color: '#374151',
                    font: { size: 11 }
                }
            }
        }
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#374151',
                    font: { size: 11 },
                    padding: 12,
                    usePointStyle: true
                }
            }
        },
        cutout: '60%'
    };

    const recommendations = [
        {
            title: 'Improve Pacing in Technical Explanations',
            priority: 'High',
            description: 'Take time to structure complex technical concepts before speaking. Consider using analogies.',
            impact: 'Could improve clarity by 10-15%',
            actions: ['Practice explaining 3 technical concepts before your next session', 'Record yourself explaining a complex topic', 'Use the STAR method for structured responses']
        },
        {
            title: 'Enhance Sentiment Expression',
            priority: 'Medium',
            description: 'Your sentiment scores are in the neutral range. Show more enthusiasm for your projects.',
            impact: 'Could improve overall impression by 12%',
            actions: ['Use more dynamic language when discussing achievements', 'Practice storytelling techniques', 'Highlight your passion for the role']
        },
        {
            title: 'Expand on Technical Architecture',
            priority: 'Medium',
            description: 'Your technical accuracy is strong. Now expand with design tradeoffs and scalability concerns.',
            impact: 'Could demonstrate senior-level thinking',
            actions: ['Prepare examples of technical tradeoffs you made', 'Discuss scalability considerations in your projects', 'Explain alternative architectural approaches']
        }
    ];

    const exportAsImage = () => {
        if (dashboardRef.current) {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            // Note: In a real implementation, you'd use html2canvas library
            alert('Export functionality would use html2canvas library to save as PNG');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50" ref={dashboardRef}>
            <div className="max-w-7xl mx-auto p-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl">
                                <Brain className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    Multimodal Assessment Dashboard
                                </h1>
                                <p className="text-gray-600 ml-1">Comprehensive feedback analysis with actionable insights</p>
                            </div>
                        </div>
                        <button
                            onClick={exportAsImage}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all"
                        >
                            <Download className="w-5 h-5" />
                            Export for Paper
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl p-6 border border-purple-200 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-100 rounded-xl">
                                <Target className="w-6 h-6 text-purple-600" />
                            </div>
                            <span className="text-2xl font-bold text-purple-600">+20%</span>
                        </div>
                        <h3 className="text-sm text-gray-600 mb-1">Overall Improvement</h3>
                        <p className="text-xs text-gray-500">vs. baseline</p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-blue-200 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-blue-100 rounded-xl">
                                <TrendingUp className="w-6 h-6 text-blue-600" />
                            </div>
                            <span className="text-2xl font-bold text-blue-600">8/12</span>
                        </div>
                        <h3 className="text-sm text-gray-600 mb-1">Dimensions Analyzed</h3>
                        <p className="text-xs text-gray-500">multimodal metrics</p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-green-200 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-green-100 rounded-xl">
                                <Award className="w-6 h-6 text-green-600" />
                            </div>
                            <span className="text-2xl font-bold text-green-600">82%</span>
                        </div>
                        <h3 className="text-sm text-gray-600 mb-1">Current Score</h3>
                        <p className="text-xs text-gray-500">average across metrics</p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-pink-200 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-pink-100 rounded-xl">
                                <Users className="w-6 h-6 text-pink-600" />
                            </div>
                            <span className="text-2xl font-bold text-pink-600">5</span>
                        </div>
                        <h3 className="text-sm text-gray-600 mb-1">Sessions Completed</h3>
                        <p className="text-xs text-gray-500">practice sessions</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-2xl p-1 mb-6 border border-gray-200 inline-flex">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-2 rounded-xl transition-all ${activeTab === 'overview' ? 'bg-purple-600 text-white' : 'text-gray-600'}`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('metrics')}
                        className={`px-6 py-2 rounded-xl transition-all ${activeTab === 'metrics' ? 'bg-purple-600 text-white' : 'text-gray-600'}`}
                    >
                        Performance Metrics
                    </button>
                    <button
                        onClick={() => setActiveTab('recommendations')}
                        className={`px-6 py-2 rounded-xl transition-all ${activeTab === 'recommendations' ? 'bg-purple-600 text-white' : 'text-gray-600'}`}
                    >
                        Recommendations
                    </button>
                    <button
                        onClick={() => setActiveTab('comparison')}
                        className={`px-6 py-2 rounded-xl transition-all ${activeTab === 'comparison' ? 'bg-purple-600 text-white' : 'text-gray-600'}`}
                    >
                        Comparison
                    </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <Zap className="w-5 h-5 text-purple-600" />
                                <h3 className="text-xl font-bold">Performance Trends</h3>
                            </div>
                            <div style={{ height: '300px' }}>
                                <Line data={improvementData} options={chartOptions} />
                            </div>
                            <p className="text-sm text-gray-600 mt-4 text-center">
                                Steady improvement of 20% over 5 sessions
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <Brain className="w-5 h-5 text-blue-600" />
                                <h3 className="text-xl font-bold">Multimodal Assessment</h3>
                            </div>
                            <div style={{ height: '300px' }}>
                                <Radar data={multimodalData} options={radarOptions} />
                            </div>
                            <p className="text-sm text-gray-600 mt-4 text-center">
                                12 dimensions analyzed per response
                            </p>
                        </div>
                    </div>
                )}

                {/* Performance Metrics Tab */}
                {activeTab === 'metrics' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <Target className="w-5 h-5 text-green-600" />
                                <h3 className="text-xl font-bold">Category Performance</h3>
                            </div>
                            <div style={{ height: '300px' }}>
                                <Bar data={categoryData} options={chartOptions} />
                            </div>
                            <p className="text-sm text-gray-600 mt-4 text-center">
                                Technical accuracy leads at 88%
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <MessageSquare className="w-5 h-5 text-pink-600" />
                                <h3 className="text-xl font-bold">Sentiment Analysis</h3>
                            </div>
                            <div style={{ height: '300px' }}>
                                <Doughnut data={sentimentData} options={doughnutOptions} />
                            </div>
                            <p className="text-sm text-gray-600 mt-4 text-center">
                                68% positive sentiment detected
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg lg:col-span-2">
                            <div className="flex items-center gap-2 mb-4">
                                <Eye className="w-5 h-5 text-purple-600" />
                                <h3 className="text-xl font-bold">Technical Depth Analysis</h3>
                            </div>
                            <div style={{ height: '300px' }}>
                                <Bar data={technicalDepthData} options={chartOptions} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Recommendations Tab */}
                {activeTab === 'recommendations' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                            <div className="flex items-center gap-2 mb-6">
                                <Target className="w-5 h-5 text-purple-600" />
                                <h3 className="text-xl font-bold">Actionable Recommendations</h3>
                            </div>

                            {recommendations.map((rec, index) => (
                                <div key={index} className="mb-6 pb-6 border-b border-gray-200 last:border-0 last:pb-0">
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h4 className="text-lg font-semibold text-gray-900">{rec.title}</h4>
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-2 ${rec.priority === 'High' ? 'bg-red-100 text-red-700' :
                                                    rec.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-blue-100 text-blue-700'
                                                }`}>
                                                {rec.priority} Priority
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-gray-600 mb-3">{rec.description}</p>
                                    <p className="text-sm font-semibold text-purple-600 mb-4">{rec.impact}</p>
                                    <div className="space-y-2">
                                        <h5 className="text-sm font-semibold text-gray-700">Recommended Actions:</h5>
                                        <ul className="space-y-2">
                                            {rec.actions.map((action, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                                    <span className="text-purple-600 mt-1">•</span>
                                                    <span>{action}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
                            <h4 className="text-lg font-semibold text-gray-900 mb-3">Overall Assessment</h4>
                            <p className="text-gray-700 mb-4">
                                Your multimodal assessment shows strong technical competency with excellent problem-solving skills and code quality.
                                The most significant opportunity for improvement is in pacing and delivery, which would enhance your overall communication effectiveness.
                            </p>
                            <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-gray-600">8 metrics above 80%</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                    <span className="text-gray-600">3 metrics at 70-80%</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                    <span className="text-gray-600">1 metric below 70%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Comparison Tab */}
                {activeTab === 'comparison' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                            <h3 className="text-xl font-bold mb-4">Dimension Comparison</h3>
                            <div style={{ height: '400px' }}>
                                <Radar data={multimodalData} options={radarOptions} />
                            </div>
                            <div className="mt-4 text-sm text-gray-600">
                                <p>Solid improvements across all dimensions</p>
                                <p className="text-purple-600 font-semibold">Biggest gains: Technical Accuracy (+13%)</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg space-y-4">
                            <h3 className="text-xl font-bold">Performance Breakdown</h3>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-semibold">Technical Skills</span>
                                        <span className="text-sm font-bold text-green-600">88%</span>
                                    </div>
                                    <div className="h-2 bg-gray-200 rounded-full">
                                        <div className="h-2 bg-green-500 rounded-full" style={{ width: '88%' }}></div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-semibold">Communication</span>
                                        <span className="text-sm font-bold text-blue-600">82%</span>
                                    </div>
                                    <div className="h-2 bg-gray-200 rounded-full">
                                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: '82%' }}></div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-semibold">Emotional Intelligence</span>
                                        <span className="text-sm font-bold text-pink-600">75%</span>
                                    </div>
                                    <div className="h-2 bg-gray-200 rounded-full">
                                        <div className="h-2 bg-pink-500 rounded-full" style={{ width: '75%' }}></div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-semibold">Professionalism</span>
                                        <span className="text-sm font-bold text-purple-600">85%</span>
                                    </div>
                                    <div className="h-2 bg-gray-200 rounded-full">
                                        <div className="h-2 bg-purple-500 rounded-full" style={{ width: '85%' }}></div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 p-4 bg-purple-50 rounded-xl">
                                <h4 className="text-sm font-semibold mb-2 text-purple-900">Key Insights</h4>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• Strong technical competency demonstrated</li>
                                    <li>• Communication clarity improved by 12%</li>
                                    <li>• Room for growth in emotional expression</li>
                                    <li>• Consistent professionalism maintained</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {/* Architecture Diagram */}
                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg mt-6">
                    <h3 className="text-3xl font-bold mb-6 text-indigo-600">Multimodal Assessment Architecture</h3>
                    <div className="flowchart-container" style={{ height: '400px', overflow: 'auto' }}>
                        <div className="flex items-center justify-center space-x-3 py-4 px-2">
                            {/* Stage 1: Input */}
                            <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-xl p-4 border-2 border-cyan-300 shadow-md w-[160px] flex-shrink-0">
                                <div className="font-bold text-cyan-800 mb-2 text-sm text-center">Audio Input</div>
                                <div className="space-y-1.5 text-xs text-cyan-700 text-center">
                                    <div className="bg-cyan-50 rounded px-2 py-1">Voice Recording</div>
                                </div>
                            </div>

                            <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                            {/* Stage 2: STT */}
                            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border-2 border-blue-300 shadow-md w-[160px] flex-shrink-0">
                                <div className="font-bold text-blue-800 mb-2 text-sm">Speech-to-Text</div>
                                <div className="text-xs text-blue-700">Whisper API</div>
                            </div>

                            <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                            {/* Stage 3: Parallel Analysis */}
                            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border-2 border-green-300 shadow-md w-[200px] flex-shrink-0">
                                <div className="font-bold text-green-800 mb-2 text-sm">Multimodal Analysis</div>
                                <div className="grid grid-cols-2 gap-1 text-xs text-green-700">
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Sentiment</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Tone</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Clarity</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Confidence</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Technical</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">EI</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Pacing</div>
                                    <div className="bg-green-50 rounded px-1 py-1 text-center">Relevance</div>
                                </div>
                            </div>

                            <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                            {/* Stage 4: Aggregation */}
                            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 border-2 border-yellow-300 shadow-md w-[160px] flex-shrink-0">
                                <div className="font-bold text-yellow-800 mb-2 text-sm">Score Aggregation</div>
                                <div className="text-xs text-yellow-700 text-center">Weighted Average</div>
                            </div>

                            <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                            {/* Stage 5: Feedback */}
                            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-4 border-2 border-indigo-300 shadow-md w-[160px] flex-shrink-0">
                                <div className="font-bold text-indigo-800 mb-2 text-sm">Feedback Generation</div>
                                <div className="text-xs text-indigo-700 text-center">Recommendations</div>
                            </div>

                            <div className="text-gray-400 text-2xl flex-shrink-0">→</div>

                            {/* Stage 6: Display */}
                            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 border-2 border-emerald-300 shadow-md w-[160px] flex-shrink-0">
                                <div className="font-bold text-emerald-800 mb-2 text-sm">Display</div>
                                <div className="text-xs text-emerald-700 text-center">Dashboard</div>
                            </div>
                        </div>
                    </div>
                    <p className="text-base text-gray-600 mt-6 text-center">
                        12 concurrent analysis dimensions • Latency: ~3.5s • Accuracy: 87.3%
                    </p>
                </div>
            </div>
        </div>
    );
}




