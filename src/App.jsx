import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './store/authStore'
import { supabase } from './lib/supabase'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import InterviewSetupPage from './pages/InterviewSetupPage'
import InterviewRoomPage from './pages/InterviewRoomPage'
import InterviewDetailPage from './pages/InterviewDetailPage'
import PeerSearchPage from './pages/PeerSearchPage'
import PeerRoomPage from './pages/PeerRoomPage'
import ResumeAnalyzerPage from './pages/ResumeAnalyzerPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ResearchPage from './pages/ResearchPage'
import MultimodalDashboardPage from './pages/MultimodalDashboardPage'

// Components
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

function App() {
	const { setUser, setSession } = useAuthStore()

	useEffect(() => {
		// Check active sessions and get the user
		supabase.auth.getSession().then(({ data: { session } }) => {
			setSession(session)
			setUser(session?.user ?? null)
		})

		// Listen for auth changes
		const { data: { subscription } } = supabase.auth.onAuthStateChange(
			async (_event, session) => {
				setSession(session)
				setUser(session?.user ?? null)
			}
		)

		return () => subscription.unsubscribe()
	}, [setUser, setSession])

	return (
		<Router>
			<Routes>
				{/* Public routes */}
				<Route path="/" element={<LandingPage />} />
				<Route path="/login" element={<LoginPage />} />
				<Route path="/signup" element={<SignupPage />} />

				{/* Protected routes */}
				<Route
					path="/dashboard"
					element={
						<ProtectedRoute>
							<Layout>
								<DashboardPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/interview/setup"
					element={
						<ProtectedRoute>
							<Layout>
								<InterviewSetupPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/interview/:id"
					element={
						<ProtectedRoute>
							<InterviewRoomPage />
						</ProtectedRoute>
					}
				/>

				<Route
					path="/interview/:id/details"
					element={
						<ProtectedRoute>
							<Layout>
								<InterviewDetailPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/peer-search"
					element={
						<ProtectedRoute>
							<Layout>
								<PeerSearchPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/peer-room/:roomId"
					element={
						<ProtectedRoute>
							<PeerRoomPage />
						</ProtectedRoute>
					}
				/>

				<Route
					path="/resume-analyzer"
					element={
						<ProtectedRoute>
							<Layout>
								<ResumeAnalyzerPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/analytics"
					element={
						<ProtectedRoute>
							<Layout>
								<AnalyticsPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/research"
					element={
						<ProtectedRoute>
							<Layout>
								<ResearchPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				<Route
					path="/multimodal-feedback"
					element={
						<ProtectedRoute>
							<Layout>
								<MultimodalDashboardPage />
							</Layout>
						</ProtectedRoute>
					}
				/>

				{/* Catch all */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</Router>
	)
}

export default App
