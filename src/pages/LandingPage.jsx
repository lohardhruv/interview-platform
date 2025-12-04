import { Link } from 'react-router-dom'
import { ArrowRight, Zap, BarChart3, Users, FileText, Target } from 'lucide-react'

export default function LandingPage() {
    const features = [
        {
            icon: <Target className="w-12 h-12" />,
            title: 'AI-Powered Interviews',
            description: 'Practice with our intelligent 3D interviewer powered by Google Gemini'
        },
        {
            icon: <BarChart3 className="w-12 h-12" />,
            title: 'Real-time Analytics',
            description: 'Get detailed feedback on your performance, tone, and confidence'
        },
        {
            icon: <Users className="w-12 h-12" />,
            title: 'Peer-to-Peer Practice',
            description: 'Connect with others for mock interviews and mutual feedback'
        },
        {
            icon: <FileText className="w-12 h-12" />,
            title: 'Resume Analyzer',
            description: 'Analyze your resume and get personalized improvement suggestions'
        },
        {
            icon: <Target className="w-12 h-12" />,
            title: 'Job Matching',
            description: 'Get tailored job recommendations based on your profile'
        },
        {
            icon: <Zap className="w-12 h-12" />,
            title: 'Progress Tracking',
            description: 'Track your interview skills improvement over time'
        }
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Navigation */}
            <nav className="container mx-auto px-4 py-6">
                <div className="flex justify-between items-center">
                    <div className="text-2xl font-bold text-white">InterviewAI</div>
                    <div className="flex gap-4">
                        <Link to="/login" className="px-4 py-2 text-white hover:opacity-80">
                            Login
                        </Link>
                        <Link
                            to="/signup"
                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="container mx-auto px-4 py-32 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 blur-3xl"></div>
                <div className="relative text-center">
                    <div className="inline-block px-4 py-2 bg-purple-500/20 backdrop-blur-xl rounded-full border border-purple-500/30 mb-6">
                        <span className="text-purple-300 text-sm font-semibold">✨ AI-Powered Interview Practice</span>
                    </div>
                    <h1 className="text-7xl font-bold text-white mb-6 leading-tight">
                        Master Your Next <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Interview</span>
                    </h1>
                    <p className="text-2xl text-slate-300 mb-10 max-w-3xl mx-auto leading-relaxed">
                        Practice with intelligent AI interviewers, receive real-time feedback, and elevate your career prospects
                    </p>
                    <div className="flex gap-4 justify-center mb-12">
                        <Link
                            to="/signup"
                            className="group px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all font-semibold flex items-center gap-2 text-lg hover:scale-105"
                        >
                            Start Free Trial
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <button className="px-10 py-5 border-2 border-white/30 backdrop-blur-xl bg-white/5 text-white rounded-xl hover:bg-white/10 transition-all font-semibold text-lg">
                            Watch Demo
                        </button>
                    </div>
                    <div className="flex items-center justify-center gap-12 text-slate-400">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                            <span>Real-time Feedback</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                            <span>AI-Powered</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                            <span>100% Free</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-5xl font-bold text-white mb-4">
                        Everything You <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Need to Succeed</span>
                    </h2>
                    <p className="text-xl text-slate-400">Powerful features to help you ace your interviews</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="group bg-gradient-to-br from-slate-800 to-slate-800/50 backdrop-blur-xl p-8 rounded-2xl border border-slate-700 hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 hover:scale-105"
                        >
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <div className="text-purple-400">{feature.icon}</div>
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                            <p className="text-slate-400 leading-relaxed">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="container mx-auto px-4 py-20">
                <div className="relative bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 rounded-3xl p-16 text-center overflow-hidden">
                    <div className="absolute inset-0 bg-grid-white/5 bg-[length:20px_20px]"></div>
                    <div className="relative">
                        <h2 className="text-5xl font-bold text-white mb-4">
                            Ready to <span className="text-yellow-300">Ace</span> Your Next Interview?
                        </h2>
                        <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                            Join thousands of professionals preparing for their dream jobs with AI-powered interview practice
                        </p>
                        <Link
                            to="/signup"
                            className="inline-flex items-center gap-2 px-10 py-5 bg-white text-purple-600 rounded-xl hover:bg-slate-100 transition-all font-semibold text-lg shadow-2xl hover:scale-105"
                        >
                            Start Practicing Now
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <div className="mt-8 flex items-center justify-center gap-8 text-white/70">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white">1000+</div>
                                <div className="text-sm">Active Users</div>
                            </div>
                            <div className="w-px h-12 bg-white/30"></div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white">500+</div>
                                <div className="text-sm">Interviews Per Day</div>
                            </div>
                            <div className="w-px h-12 bg-white/30"></div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white">98%</div>
                                <div className="text-sm">Success Rate</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="container mx-auto px-4 py-8 border-t border-slate-800">
                <div className="text-center text-slate-400">
                    <p>&copy; 2024 InterviewAI. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}

