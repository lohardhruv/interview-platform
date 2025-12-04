import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { Experience } from '../components/Experience'
import UserInput from '../components/UserInput'
import FeedbackAnalysis from '../components/FeedbackAnalysis'
import { chatbotService } from '../components/hooks/chatbotService'
import { supabase } from '../lib/supabase'
import AnalyticsDashboard from '../components/AnalyticsDashboard'

export default function InterviewRoomPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [response, setResponse] = useState({
        response: "Hello! Welcome to our interview today. I'm excited to learn more about you and your background. Let's start with you telling me a bit about yourself and what interests you about this position.",
        speechData: {
            audioFilePath: "",
            visemes: null,
        },
        feedback: null,
    })
    const [isChatbotReady, setIsChatbotReady] = useState(false)
    const [interviewSettings, setInterviewSettings] = useState(null)
    const [showAnalytics, setShowAnalytics] = useState(false)
    const [overallStats, setOverallStats] = useState(null)
    const [isFinishing, setIsFinishing] = useState(false)
    const [currentFeedback, setCurrentFeedback] = useState(null)
    const videoRef = useRef(null)
    const [hasCameraError, setHasCameraError] = useState(false)
    const hasMarkedCompletedRef = useRef(false)

    // In InterviewRoomPage: after setInterviewSettings(data), trigger init in separate effect.
    // Inside InterviewRoomPage, after state declarations

    useEffect(() => {
        const loadInterview = async () => {
            try {
                const { data, error } = await supabase
                    .from('interviews')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) {
                    console.error('Error loading interview settings:', error);
                    return;
                }

                setInterviewSettings(data);
            } catch (err) {
                console.error('Unexpected error loading interview:', err);
            }
        };

        if (id) {
            loadInterview();
        }
    }, [id]);

    useEffect(() => {
        if (!interviewSettings) return;
        const init = async () => {
            try {
                const settingsToSend = {
                    job_title: interviewSettings.job_title,
                    company_name: interviewSettings.company_name,
                    interviewer_name: interviewSettings.interviewer_name,
                    interviewer_surname: interviewSettings.interviewer_surname,
                    my_name: interviewSettings.my_name,
                    my_surname: interviewSettings.my_surname,
                    language: interviewSettings.language,
                    link_to_resume: interviewSettings.link_to_resume || interviewSettings.resume_url,
                    tts_voice: interviewSettings.tts_voice || "en-US",
                    speechLanguage: interviewSettings.speech_language || "en"
                };
                console.log("🚀 Sending settings to backend:", settingsToSend);
                await chatbotService.init(settingsToSend);
                setIsChatbotReady(true);
            } catch (initError) {
                console.error("❌ Error initializing chatbot:", initError);
                // setIsChatbotReady(false) and show UI to retry, or still allow local UI
                setIsChatbotReady(false);
            }
        };
        init();
    }, [interviewSettings, setIsChatbotReady]);


    useEffect(() => {
        if (response.feedback) {
            setCurrentFeedback(response.feedback)
            // Save feedback to interview record
            saveFeedbackToInterview(response.feedback)
        }
    }, [response])

    const saveFeedbackToInterview = async (feedback) => {
        try {
            // Update interview with feedback
            await supabase
                .from('interviews')
                .update({
                    feedback_scores: feedback,
                    updated_at: new Date().toISOString()
                })
                .eq('id', id)
        } catch (error) {
            console.error('Error saving feedback:', error)
        }
    }

    // Simple webcam preview for tone & personality self-check
    useEffect(() => {
        let stream = null

        const startCamera = async () => {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setHasCameraError(true)
                return
            }
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
                if (videoRef.current) {
                    videoRef.current.srcObject = stream
                }
            } catch (err) {
                console.error('Error accessing camera:', err)
                setHasCameraError(true)
            }
        }

        startCamera()

        return () => {
            if (stream) {
                stream.getTracks().forEach((track) => track.stop())
            }
        }
    }, [])

    const handleFinishInterview = async () => {
        if (isFinishing || hasMarkedCompletedRef.current) return
        setIsFinishing(true)
        try {
            // 1) Get aggregated ML-driven stats from the chatbot session (tone, confidence, etc.)
            const stats = await chatbotService.getStats()

            if (stats) {
                setOverallStats(stats)
                setShowAnalytics(true)

                // 2) Persist detailed report to Supabase interview record
                await supabase
                    .from('interviews')
                    .update({
                        overall_score: stats.overallScore,
                        feedback_scores: stats,
                        completed: true,
                        completed_at: new Date().toISOString()
                    })
                    .eq('id', id)

                hasMarkedCompletedRef.current = true

                // After saving, send user back to dashboard where they see the completed interview
                // and can open the Analytics page for detailed stats.
                navigate('/dashboard')
            } else {
                console.error('Failed to fetch session stats from chatbot')
            }
        } catch (error) {
            console.error('Error finishing interview:', error)
        } finally {
            setIsFinishing(false)
        }
    }

    // If user navigates away or closes the room without explicitly ending,
    // mark the interview as completed with whatever stats are currently available.
    useEffect(() => {
        return () => {
            if (hasMarkedCompletedRef.current) return

            const autoComplete = async () => {
                try {
                    let stats = null
                    try {
                        stats = await chatbotService.getStats()
                    } catch (e) {
                        console.warn('Auto-complete: could not fetch stats on exit', e)
                    }

                    const updatePayload = stats
                        ? {
                            overall_score: stats.overallScore,
                            feedback_scores: stats,
                            completed: true,
                            completed_at: new Date().toISOString()
                        }
                        : {
                            completed: true,
                            completed_at: new Date().toISOString()
                        }

                    await supabase
                        .from('interviews')
                        .update(updatePayload)
                        .eq('id', id)

                    hasMarkedCompletedRef.current = true
                } catch (err) {
                    console.error('Error auto-completing interview on exit:', err)
                }
            }

            autoComplete()
        }
    }, [id])

    return (
        <div className="main-container" data-chatbot-ready={isChatbotReady}>
            <div className="canvas-wrapper">
                <Canvas shadows camera={{ position: [0, 0, 8], fov: 42 }} className="canvas">
                    <color attach="background" args={["#0a0a0a"]} />
                    <Experience response={response} />
                </Canvas>

                {/* User Input Component - Bottom Layer */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 100 }}>
                    <UserInput setResponse={setResponse} isChatbotReady={isChatbotReady} setIsChatbotReady={setIsChatbotReady} />
                </div>

                {/* Minimal Feedback Display - Top Right Corner */}
                {currentFeedback && (
                    <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 200, maxWidth: '320px' }}>
                        <FeedbackAnalysis feedback={currentFeedback} />
                    </div>
                )}

                {/* Minimal Finish Button - Top Left */}
                <div style={{ position: 'fixed', top: '24px', left: '24px', zIndex: 150 }}>
                    <button
                        onClick={handleFinishInterview}
                        disabled={isFinishing}
                        className="px-4 py-2 bg-slate-800/80 backdrop-blur-md text-slate-300 rounded-lg hover:bg-slate-700/80 disabled:opacity-60 disabled:cursor-not-allowed transition-all text-sm font-medium border border-slate-700/50 hover:border-slate-600"
                    >
                        {isFinishing ? 'Generating Report...' : 'End Interview'}
                    </button>
                </div>
            </div>

            {/* Camera preview for self-review of tone & presence */}
            {!hasCameraError && (
                <div
                    style={{
                        position: 'fixed',
                        bottom: '24px',
                        right: '24px',
                        zIndex: 180,
                        width: '260px',
                        height: '150px',
                        borderRadius: '0.75rem',
                        overflow: 'hidden',
                        border: '1px solid rgba(148, 163, 184, 0.7)',
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <div
                        style={{
                            padding: '6px 10px',
                            fontSize: '11px',
                            color: '#e2e8f0',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid rgba(30, 64, 175, 0.5)',
                            background:
                                'linear-gradient(to right, rgba(37, 99, 235, 0.35), rgba(30, 64, 175, 0.1))',
                        }}
                    >
                        <span>Cam preview • tone & presence check</span>
                    </div>
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                </div>
            )}

            {/* Post-interview detailed analytics report */}
            {showAnalytics && overallStats && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
                    <div className="relative max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-slate-900/95 p-4 sm:p-6 shadow-2xl border border-slate-700/60">
                        <button
                            onClick={() => setShowAnalytics(false)}
                            className="absolute right-4 top-4 rounded-full bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-100 hover:bg-slate-700"
                        >
                            Close
                        </button>
                        <AnalyticsDashboard overallStats={overallStats} />
                    </div>
                </div>
            )}

            <div className="loading">
                <div className="w-8 h-8 border-2 border-slate-600 border-t-white rounded-full animate-spin"></div>
                <span>Preparing interview room...</span>
            </div>
        </div>
    )
}



