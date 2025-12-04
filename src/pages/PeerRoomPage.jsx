import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import { supabase } from '../lib/supabase'
import { Users, Video, VideoOff, MessageCircle, X, Send, Copy, Mic, MicOff, Phone, Star } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const SOCKET_URL = API_URL

export default function PeerRoomPage() {
    const { roomId } = useParams()
    const navigate = useNavigate()
    const [socket, setSocket] = useState(null)
    const [room, setRoom] = useState(null)
    const [participants, setParticipants] = useState([])
    const [messages, setMessages] = useState([])
    const [messageText, setMessageText] = useState('')
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef(null)

    // WebRTC state
    const localVideoRef = useRef(null)
    const remoteVideoRef = useRef(null)
    const peerConnectionRef = useRef(null)
    const localStreamRef = useRef(null)
    const [isVideoEnabled, setIsVideoEnabled] = useState(true)
    const [isAudioEnabled, setIsAudioEnabled] = useState(true)
    const [isCallActive, setIsCallActive] = useState(false)
    const remoteUserIdRef = useRef(null)
    
    // Scoring state
    const [showScoreModal, setShowScoreModal] = useState(false)
    const [scoreData, setScoreData] = useState({
        overallScore: 75,
        communicationScore: 75,
        technicalScore: 75,
        problemSolvingScore: 75,
        feedbackText: ''
    })
    const [scoringForUserId, setScoringForUserId] = useState(null)
    const [hasSubmittedScore, setHasSubmittedScore] = useState(false)

    useEffect(() => {
        initializeRoom()
        return () => {
            // Cleanup WebRTC
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach(track => track.stop())
            }
            if (peerConnectionRef.current) {
                peerConnectionRef.current.close()
            }
            if (socket) {
                socket.disconnect()
            }
        }
    }, [roomId])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const initializeRoom = async () => {
        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser()
            setCurrentUser(user)

            // Load room details
            const { data: { session } } = await supabase.auth.getSession()
            const response = await fetch(`${API_URL}/api/peer/rooms/${roomId}`, {
                headers: {
                    'Authorization': `Bearer ${session.access_token}`
                }
            })

            const result = await response.json()
            if (result.success) {
                setRoom(result.data)
                const initialParticipants = result.data.peer_room_participants || []
                setParticipants(initialParticipants)
                console.log('Initial participants loaded:', initialParticipants.map(p => p.user_id))
            } else {
                alert('Room not found')
                navigate('/peer-search')
                return
            }

            // Initialize socket
            const newSocket = io(SOCKET_URL, {
                reconnection: true,
                reconnectionDelay: 1000
            })

            newSocket.on('connect', () => {
                console.log('✅ Connected to peer socket')
                newSocket.emit('join-peer-room', {
                    roomId,
                    user
                })
            })

            newSocket.on('peer-room-state', (data) => {
                console.log('Peer room state received:', data)
                setRoom(data.room)
                const participantsList = data.participants || data.room?.peer_room_participants || []
                setParticipants(participantsList)
                console.log('Participants from state:', participantsList.map(p => p.user_id))
                setLoading(false)
            })

            newSocket.on('peer-joined', (data) => {
                console.log('Peer joined event received:', data)
                console.log('Updated participants:', data.room?.peer_room_participants)
                if (data.room) {
                    setRoom(data.room)
                    const updatedParticipants = data.room.peer_room_participants || []
                    setParticipants(updatedParticipants)
                    console.log('Current user:', user?.id)
                    console.log('All participants:', updatedParticipants.map(p => p.user_id))
                }
            })

            newSocket.on('peer-room-updated', (data) => {
                console.log('Peer room updated event:', data)
                if (data.room) {
                    setRoom(data.room)
                }
                if (data.participants) {
                    setParticipants(data.participants)
                    console.log('Updated participants list:', data.participants.map(p => p.user_id))
                }
            })

            newSocket.on('peer-left', (data) => {
                console.log('Peer left:', data)
                setParticipants(prev => prev.filter(p => p.user_id !== data.userId))

                // End call if the peer left
                if (data.userId === remoteUserIdRef.current) {
                    endVideoCall()
                }
            })

            // WebRTC signaling events
            newSocket.on('webrtc-offer', async (data) => {
                console.log('Received WebRTC offer:', data)
                await handleOffer(data.offer, data.fromUserId)
            })

            newSocket.on('webrtc-answer', async (data) => {
                console.log('Received WebRTC answer:', data)
                await handleAnswer(data.answer)
            })

            newSocket.on('webrtc-ice-candidate', async (data) => {
                console.log('Received ICE candidate:', data)
                await handleIceCandidate(data.candidate)
            })

            newSocket.on('peer-message-received', (data) => {
                setMessages(prev => [...prev, {
                    userId: data.userId,
                    message: data.message,
                    timestamp: data.timestamp,
                    isCurrentUser: data.userId === user?.id
                }])
            })

            newSocket.on('peer-error', (data) => {
                console.error('Peer error:', data)
                alert(data.message)
            })

            setSocket(newSocket)
        } catch (error) {
            console.error('Error initializing room:', error)
            setLoading(false)
        }
    }

    const handleSendMessage = (e) => {
        e.preventDefault()
        if (!messageText.trim() || !socket) return

        socket.emit('peer-message', {
            roomId,
            message: messageText.trim()
        })

        setMessageText('')
    }

    // WebRTC functions
    const startVideoCall = async (targetUserId) => {
        try {
            // Get user media
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            })

            localStreamRef.current = stream
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream
            }

            // Create peer connection
            const configuration = {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:stun1.l.google.com:19302' }
                ]
            }

            const peerConnection = new RTCPeerConnection(configuration)
            peerConnectionRef.current = peerConnection
            remoteUserIdRef.current = targetUserId

            // Add local stream tracks
            stream.getTracks().forEach(track => {
                peerConnection.addTrack(track, stream)
            })

            // Handle remote stream
            peerConnection.ontrack = (event) => {
                console.log('Received remote stream')
                if (remoteVideoRef.current) {
                    remoteVideoRef.current.srcObject = event.streams[0]
                }
            }

            // Handle ICE candidates
            peerConnection.onicecandidate = (event) => {
                if (event.candidate && socket) {
                    socket.emit('webrtc-ice-candidate', {
                        roomId,
                        candidate: event.candidate,
                        toUserId: targetUserId
                    })
                }
            }

            // Create and send offer
            const offer = await peerConnection.createOffer()
            await peerConnection.setLocalDescription(offer)

            if (socket) {
                socket.emit('webrtc-offer', {
                    roomId,
                    offer,
                    toUserId: targetUserId
                })
            }

            setIsCallActive(true)
        } catch (error) {
            console.error('Error starting video call:', error)
            alert('Failed to start video call. Please check your camera and microphone permissions.')
        }
    }

    const handleOffer = async (offer, fromUserId) => {
        try {
            // Get user media if not already got
            if (!localStreamRef.current) {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                })
                localStreamRef.current = stream
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream
                }
            }

            // Create peer connection
            const configuration = {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:stun1.l.google.com:19302' }
                ]
            }

            const peerConnection = new RTCPeerConnection(configuration)
            peerConnectionRef.current = peerConnection
            remoteUserIdRef.current = fromUserId

            // Add local stream tracks
            localStreamRef.current.getTracks().forEach(track => {
                peerConnection.addTrack(track, localStreamRef.current)
            })

            // Handle remote stream
            peerConnection.ontrack = (event) => {
                console.log('Received remote stream')
                if (remoteVideoRef.current) {
                    remoteVideoRef.current.srcObject = event.streams[0]
                }
            }

            // Handle ICE candidates
            peerConnection.onicecandidate = (event) => {
                if (event.candidate && socket) {
                    socket.emit('webrtc-ice-candidate', {
                        roomId,
                        candidate: event.candidate,
                        toUserId: fromUserId
                    })
                }
            }

            // Set remote description and create answer
            await peerConnection.setRemoteDescription(new RTCSessionDescription(offer))
            const answer = await peerConnection.createAnswer()
            await peerConnection.setLocalDescription(answer)

            if (socket) {
                socket.emit('webrtc-answer', {
                    roomId,
                    answer,
                    toUserId: fromUserId
                })
            }

            setIsCallActive(true)
        } catch (error) {
            console.error('Error handling offer:', error)
        }
    }

    const handleAnswer = async (answer) => {
        try {
            if (peerConnectionRef.current) {
                await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer))
            }
        } catch (error) {
            console.error('Error handling answer:', error)
        }
    }

    const handleIceCandidate = async (candidate) => {
        try {
            if (peerConnectionRef.current) {
                await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate))
            }
        } catch (error) {
            console.error('Error handling ICE candidate:', error)
        }
    }

    const endVideoCall = () => {
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop())
            localStreamRef.current = null
        }
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close()
            peerConnectionRef.current = null
        }
        if (localVideoRef.current) {
            localVideoRef.current.srcObject = null
        }
        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null
        }
        remoteUserIdRef.current = null
        setIsCallActive(false)
    }

    const toggleVideo = () => {
        if (localStreamRef.current) {
            const videoTrack = localStreamRef.current.getVideoTracks()[0]
            if (videoTrack) {
                videoTrack.enabled = !isVideoEnabled
                setIsVideoEnabled(!isVideoEnabled)
            }
        }
    }

    const toggleAudio = () => {
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0]
            if (audioTrack) {
                audioTrack.enabled = !isAudioEnabled
                setIsAudioEnabled(!isAudioEnabled)
            }
        }
    }

    const handleStartCall = async () => {
        console.log('Start call clicked')
        console.log('Current participants:', participants)
        console.log('Current user ID:', currentUser?.id)

        // Find another participant to call
        const otherParticipant = participants.find(p => p.user_id !== currentUser?.id)
        console.log('Other participant found:', otherParticipant)

        if (otherParticipant && socket) {
            console.log('Starting call with:', otherParticipant.user_id)
            await startVideoCall(otherParticipant.user_id)
        } else {
            console.error('Cannot start call:', { otherParticipant, socket, participants, currentUser })
            alert(`No other participant available to call. Participants: ${participants.length}, Current user: ${currentUser?.id}`)
        }
    }

    const handleLeaveRoom = async () => {
        endVideoCall()

        if (socket) {
            socket.emit('leave-peer-room')
            socket.disconnect()
        }

        try {
            const { data: { session } } = await supabase.auth.getSession()
            await fetch(`${API_URL}/api/peer/rooms/${roomId}/leave`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${session.access_token}`
                }
            })
        } catch (error) {
            console.error('Error leaving room:', error)
        }

        navigate('/peer-search')
    }

    const handleOpenScoreModal = (userId) => {
        setScoringForUserId(userId)
        setShowScoreModal(true)
        setHasSubmittedScore(false)
        setScoreData({
            overallScore: 75,
            communicationScore: 75,
            technicalScore: 75,
            problemSolvingScore: 75,
            feedbackText: ''
        })
    }

    const handleSubmitScore = async () => {
        if (!scoringForUserId) return

        try {
            const { data: { session } } = await supabase.auth.getSession()
            const response = await fetch(`${API_URL}/api/peer/rooms/${roomId}/score`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    ratedUserId: scoringForUserId,
                    overallScore: scoreData.overallScore,
                    communicationScore: scoreData.communicationScore,
                    technicalScore: scoreData.technicalScore,
                    problemSolvingScore: scoreData.problemSolvingScore,
                    feedbackText: scoreData.feedbackText
                })
            })

            const result = await response.json()
            if (result.success) {
                setHasSubmittedScore(true)
                setTimeout(() => {
                    setShowScoreModal(false)
                    setHasSubmittedScore(false)
                }, 2000)
            } else {
                alert(result.error || 'Failed to submit score')
            }
        } catch (error) {
            console.error('Error submitting score:', error)
            alert('Failed to submit score')
        }
    }

    // Auto-start call when second participant joins
    useEffect(() => {
        console.log('Auto-start effect triggered:', {
            participantsCount: participants.length,
            isCallActive,
            hasSocket: !!socket,
            hasCurrentUser: !!currentUser,
            participantIds: participants.map(p => p.user_id)
        })

        if (participants.length >= 2 && !isCallActive && socket && currentUser) {
            const otherParticipant = participants.find(p => p.user_id !== currentUser.id)
            console.log('Auto-start: other participant found:', otherParticipant)

            if (otherParticipant && socket) {
                // Small delay to ensure socket is ready
                const timer = setTimeout(() => {
                    console.log('Auto-starting call with:', otherParticipant.user_id)
                    startVideoCall(otherParticipant.user_id)
                }, 1500)
                return () => clearTimeout(timer)
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [participants.length, isCallActive, socket, currentUser])

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-2 border-slate-600 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-400">Loading room...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Header */}
            <div className="bg-slate-900/50 border-b border-slate-800 p-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-slate-100">{room?.title || 'Peer Practice Room'}</h1>
                        <p className="text-slate-500 text-sm mt-1">
                            {participants.length} / {room?.max_participants || 2} participants
                        </p>
                    </div>
                    <button
                        onClick={handleLeaveRoom}
                        className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-all text-sm font-medium border border-red-600/30"
                    >
                        Leave Room
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Video Call Section */}
                <div className="mb-6 bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {/* Remote Video */}
                        <div className="relative bg-slate-950 rounded-lg overflow-hidden aspect-video">
                            <video
                                ref={remoteVideoRef}
                                autoPlay
                                playsInline
                                className="w-full h-full object-cover"
                            />
                            {!isCallActive && (
                                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                                    <div className="text-center">
                                        <Video className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                                        <p className="text-slate-400">Waiting for peer to join...</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Local Video */}
                        <div className="relative bg-slate-950 rounded-lg overflow-hidden aspect-video">
                            <video
                                ref={localVideoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-full object-cover"
                            />
                            {!localStreamRef.current && (
                                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                                    <div className="text-center">
                                        <Video className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                                        <p className="text-slate-400">Your video</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Video Controls */}
                    <div className="flex items-center justify-center gap-4">
                        {!isCallActive ? (
                            <button
                                onClick={handleStartCall}
                                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all font-medium flex items-center gap-2"
                            >
                                <Phone className="w-5 h-5" />
                                Start Video Call
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={toggleAudio}
                                    className={`p-3 rounded-lg transition-all ${isAudioEnabled
                                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                                        : 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30'
                                        }`}
                                    title={isAudioEnabled ? 'Mute' : 'Unmute'}
                                >
                                    {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                                </button>
                                <button
                                    onClick={toggleVideo}
                                    className={`p-3 rounded-lg transition-all ${isVideoEnabled
                                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                                        : 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30'
                                        }`}
                                    title={isVideoEnabled ? 'Turn off video' : 'Turn on video'}
                                >
                                    {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                                </button>
                                <button
                                    onClick={endVideoCall}
                                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all font-medium flex items-center gap-2"
                                >
                                    <Phone className="w-5 h-5 rotate-[135deg]" />
                                    End Call
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Chat Area */}
                    <div className="lg:col-span-2 flex flex-col">
                        {/* Messages */}
                        <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-lg p-4 mb-4 overflow-y-auto min-h-[400px] max-h-[500px]">
                            {messages.length === 0 ? (
                                <div className="flex items-center justify-center h-full text-slate-500">
                                    <div className="text-center">
                                        <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p>No messages yet. Start the conversation!</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {messages.map((msg, idx) => (
                                        <div
                                            key={idx}
                                            className={`flex ${msg.isCurrentUser ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[70%] rounded-lg p-3 ${msg.isCurrentUser
                                                    ? 'bg-purple-600/20 text-purple-200 border border-purple-600/30'
                                                    : 'bg-slate-800/50 text-slate-200 border border-slate-700'
                                                    }`}
                                            >
                                                <p className="text-sm">{msg.message}</p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>
                            )}
                        </div>

                        {/* Message Input */}
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                            <input
                                type="text"
                                value={messageText}
                                onChange={(e) => setMessageText(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                            />
                            <button
                                type="submit"
                                disabled={!messageText.trim() || !socket}
                                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                <Send className="w-4 h-4" />
                                Send
                            </button>
                        </form>
                    </div>

                    {/* Sidebar - Participants */}
                    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-200">
                                <Users className="w-5 h-5 text-purple-400" />
                                Participants ({participants.length})
                            </h2>
                            <button
                                onClick={async () => {
                                    try {
                                        const { data: { session } } = await supabase.auth.getSession()
                                        const response = await fetch(`${API_URL}/api/peer/rooms/${roomId}`, {
                                            headers: {
                                                'Authorization': `Bearer ${session.access_token}`
                                            }
                                        })
                                        const result = await response.json()
                                        if (result.success) {
                                            setRoom(result.data)
                                            setParticipants(result.data.peer_room_participants || [])
                                            console.log('Refreshed participants:', result.data.peer_room_participants?.map(p => p.user_id))
                                        }
                                    } catch (error) {
                                        console.error('Error refreshing participants:', error)
                                    }
                                }}
                                className="text-xs text-purple-400 hover:text-purple-300 px-2 py-1 rounded hover:bg-slate-800/50"
                                title="Refresh participants"
                            >
                                Refresh
                            </button>
                        </div>
                        <div className="space-y-3">
                            {participants.length === 0 ? (
                                <p className="text-sm text-slate-500 text-center py-4">No participants yet</p>
                            ) : (
                                participants.map((participant, idx) => (
                                    <div
                                        key={participant.user_id || idx}
                                        className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700"
                                    >
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-slate-200">
                                                {participant.user_profiles?.full_name || participant.user_profiles?.email || 'Anonymous'}
                                            </p>
                                            <p className="text-xs text-slate-500 capitalize">{participant.role}</p>
                                            <p className="text-xs text-slate-600 font-mono">{participant.user_id?.substring(0, 8)}...</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {participant.user_id === currentUser?.id ? (
                                                <span className="text-xs text-purple-400">You</span>
                                            ) : (
                                                <button
                                                    onClick={() => handleOpenScoreModal(participant.user_id)}
                                                    className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 rounded-lg transition-all text-xs font-medium border border-purple-600/30 flex items-center gap-1"
                                                    title="Rate this participant"
                                                >
                                                    <Star className="w-3 h-3" />
                                                    Rate
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {room?.room_code && (
                            <div className="mt-6 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                                <p className="text-xs text-slate-500 mb-2">Room Code</p>
                                <div className="flex items-center gap-2">
                                    <code className="flex-1 text-lg font-mono font-bold text-purple-400">
                                        {room.room_code}
                                    </code>
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(room.room_code)
                                            alert('Room code copied!')
                                        }}
                                        className="p-2 hover:bg-slate-700 rounded"
                                    >
                                        <Copy className="w-4 h-4 text-slate-400" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Scoring Modal */}
            {showScoreModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-900 rounded-xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                    <Star className="w-6 h-6 text-purple-400" />
                                    Rate Participant
                                </h2>
                                <button
                                    onClick={() => setShowScoreModal(false)}
                                    className="text-slate-400 hover:text-white transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {hasSubmittedScore ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Star className="w-8 h-8 text-green-400 fill-green-400" />
                                    </div>
                                    <p className="text-green-400 font-semibold text-lg">Score submitted successfully!</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Overall Score */}
                                    <div>
                                        <label className="block text-slate-300 mb-2 font-medium">
                                            Overall Score: {scoreData.overallScore}%
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={scoreData.overallScore}
                                            onChange={(e) => setScoreData({ ...scoreData, overallScore: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                        />
                                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                                            <span>0%</span>
                                            <span>50%</span>
                                            <span>100%</span>
                                        </div>
                                    </div>

                                    {/* Communication Score */}
                                    <div>
                                        <label className="block text-slate-300 mb-2 font-medium">
                                            Communication: {scoreData.communicationScore}%
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={scoreData.communicationScore}
                                            onChange={(e) => setScoreData({ ...scoreData, communicationScore: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                        />
                                    </div>

                                    {/* Technical Score */}
                                    <div>
                                        <label className="block text-slate-300 mb-2 font-medium">
                                            Technical Skills: {scoreData.technicalScore}%
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={scoreData.technicalScore}
                                            onChange={(e) => setScoreData({ ...scoreData, technicalScore: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                        />
                                    </div>

                                    {/* Problem Solving Score */}
                                    <div>
                                        <label className="block text-slate-300 mb-2 font-medium">
                                            Problem Solving: {scoreData.problemSolvingScore}%
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={scoreData.problemSolvingScore}
                                            onChange={(e) => setScoreData({ ...scoreData, problemSolvingScore: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                        />
                                    </div>

                                    {/* Feedback Text */}
                                    <div>
                                        <label className="block text-slate-300 mb-2 font-medium">
                                            Additional Feedback (Optional)
                                        </label>
                                        <textarea
                                            value={scoreData.feedbackText}
                                            onChange={(e) => setScoreData({ ...scoreData, feedbackText: e.target.value })}
                                            placeholder="Provide detailed feedback..."
                                            rows={4}
                                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex gap-3 pt-4">
                                        <button
                                            onClick={handleSubmitScore}
                                            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-semibold"
                                        >
                                            Submit Score
                                        </button>
                                        <button
                                            onClick={() => setShowScoreModal(false)}
                                            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all font-medium"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

