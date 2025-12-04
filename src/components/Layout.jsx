import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Home, LayoutDashboard, FileText, Users, BarChart3, Settings, LogOut, Search, Sparkles, GraduationCap, Brain } from 'lucide-react'

export default function Layout({ children }) {
    const { signOut } = useAuthStore()
    const navigate = useNavigate()
    const location = useLocation()

    const handleSignOut = async () => {
        await signOut()
        navigate('/')
    }

    const menuItems = [
        { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', path: '/dashboard' },
        { icon: <Search className="w-5 h-5" />, label: 'Start Interview', path: '/interview/setup' },
        { icon: <Users className="w-5 h-5" />, label: 'Peer Practice', path: '/peer-search' },
        { icon: <FileText className="w-5 h-5" />, label: 'Resume Analyzer', path: '/resume-analyzer' },
        { icon: <BarChart3 className="w-5 h-5" />, label: 'Analytics', path: '/analytics' },
        { icon: <Brain className="w-5 h-5" />, label: 'Multimodal Feedback', path: '/multimodal-feedback' },
        { icon: <GraduationCap className="w-5 h-5" />, label: 'Research', path: '/research' },
    ]

    const isActive = (path) => location.pathname === path

    return (
        <div className="min-h-screen bg-slate-950 flex">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900/50 backdrop-blur-sm border-r border-slate-800 flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <Link to="/dashboard" className="flex items-center gap-3">
                        <div className="p-2 bg-purple-600/20 rounded-lg border border-purple-600/30">
                            <Sparkles className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <div className="text-lg font-semibold text-slate-100">InterviewAI</div>
                            <div className="text-xs text-slate-500">Practice • Improve</div>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 p-4">
                    <ul className="space-y-1">
                        {menuItems.map((item) => {
                            const active = isActive(item.path)
                            return (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-3 p-2.5 rounded-lg transition-all duration-200 text-sm ${active
                                            ? 'bg-purple-600/20 text-purple-300 border border-purple-600/30'
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                            }`}
                                    >
                                        <div className="w-4 h-4">
                                            {item.icon}
                                        </div>
                                        <span className="font-medium">{item.label}</span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 p-2.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg transition-colors w-full group text-sm"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
                {children}
            </div>
        </div>
    )
}

