import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Search, Video, MessageCircle, Clock, Plus, Copy, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function PeerSearchPage() {
    const navigate = useNavigate()
    const [searchType, setSearchType] = useState('public')
    const [publicRooms, setPublicRooms] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [creatingRoom, setCreatingRoom] = useState(false)
    const [roomCode, setRoomCode] = useState('')
    const [copied, setCopied] = useState(false)

    // Form state for creating room
    const [roomForm, setRoomForm] = useState({
        title: '',
        description: '',
        isPublic: true,
        maxParticipants: 2,
        practiceMode: 'interviewee'
    })

    useEffect(() => {
        if (searchType === 'public') {
            loadPublicRooms()
        }
    }, [searchType])

    const loadPublicRooms = async () => {
        try {
            setLoading(true)
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                console.error('Not authenticated')
                return
            }

            const response = await fetch(`${API_URL}/api/peer/rooms`, {
                headers: {
                    'Authorization': `Bearer ${session.access_token}`
                }
            })

            const result = await response.json()
            if (result.success) {
                setPublicRooms(result.data)
            } else {
                console.error('Error loading rooms:', result.error)
            }
        } catch (error) {
            console.error('Error fetching rooms:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreateRoom = async (e) => {
        e.preventDefault()
        try {
            setCreatingRoom(true)
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                alert('Please log in to create a room')
                return
            }

            const response = await fetch(`${API_URL}/api/peer/rooms`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    title: roomForm.title,
                    description: roomForm.description,
                    isPublic: roomForm.isPublic,
                    maxParticipants: roomForm.maxParticipants
                })
            })

            const result = await response.json()
            if (result.success) {
                if (result.data.room_code) {
                    setRoomCode(result.data.room_code)
                }
                // Navigate to the room
                navigate(`/peer-room/${result.data.id}`)
            } else {
                alert('Error creating room: ' + result.error)
            }
        } catch (error) {
            console.error('Error creating room:', error)
            alert('Error creating room. Please try again.')
        } finally {
            setCreatingRoom(false)
        }
    }

    const handleJoinRoom = async (roomId, role = 'interviewee') => {
        try {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                alert('Please log in to join a room')
                return
            }

            const response = await fetch(`${API_URL}/api/peer/rooms/${roomId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ role })
            })

            const result = await response.json()
            if (result.success) {
                navigate(`/peer-room/${roomId}`)
            } else {
                alert('Error joining room: ' + result.error)
            }
        } catch (error) {
            console.error('Error joining room:', error)
            alert('Error joining room. Please try again.')
        }
    }

    const handleJoinByCode = async () => {
        if (!roomCode.trim()) {
            alert('Please enter a room code')
            return
        }

        try {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                alert('Please log in to join a room')
                return
            }

            const response = await fetch(`${API_URL}/api/peer/rooms/join-by-code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ roomCode: roomCode.trim().toUpperCase() })
            })

            const result = await response.json()
            if (result.success) {
                navigate(`/peer-room/${result.data.roomId}`)
            } else {
                alert('Error joining room: ' + result.error)
            }
        } catch (error) {
            console.error('Error joining by code:', error)
            alert('Error joining room. Please try again.')
        }
    }

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const filteredRooms = publicRooms.filter(room =>
        room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (room.description && room.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-600/30">
                            <Users className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-semibold text-slate-100">
                                Peer-to-Peer Practice
                            </h1>
                        </div>
                    </div>
                    <p className="text-slate-500 text-sm ml-11">Connect with others and practice together</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => setSearchType('public')}
                        className={`px-6 py-2.5 rounded-lg font-medium text-sm transition-all ${
                            searchType === 'public'
                                ? 'bg-purple-600/20 text-purple-300 border border-purple-600/30'
                                : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-slate-800'
                        }`}
                    >
                        Public Rooms
                    </button>
                    <button
                        onClick={() => setSearchType('private')}
                        className={`px-6 py-2.5 rounded-lg font-medium text-sm transition-all ${
                            searchType === 'private'
                                ? 'bg-purple-600/20 text-purple-300 border border-purple-600/30'
                                : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-slate-800'
                        }`}
                    >
                        Create/Join Private Room
                    </button>
                </div>

                {searchType === 'public' ? (
                    <div>
                        {/* Search */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search for practice rooms..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                />
                            </div>
                        </div>

                        {/* Rooms List */}
                        {loading ? (
                            <div className="text-center py-12">
                                <div className="inline-block w-8 h-8 border-2 border-slate-600 border-t-purple-500 rounded-full animate-spin"></div>
                                <p className="text-slate-500 text-sm mt-4">Loading rooms...</p>
                            </div>
                        ) : filteredRooms.length === 0 ? (
                            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-12 text-center">
                                <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-slate-200 mb-2">No rooms available</h3>
                                <p className="text-slate-500 text-sm">Be the first to create a practice room!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredRooms.map((room) => (
                                    <div key={room.id} className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-5 hover:border-slate-700 transition-all">
                                        <h3 className="text-lg font-semibold mb-2 text-slate-100">{room.title}</h3>
                                        {room.description && (
                                            <p className="text-slate-500 text-sm mb-4 line-clamp-2">{room.description}</p>
                                        )}
                                        <div className="flex items-center gap-3 text-slate-400 mb-4">
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <Users className="w-3.5 h-3.5" />
                                                <span>{room.userCount}/{room.maxParticipants}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleJoinRoom(room.id, 'interviewee')}
                                                className="flex-1 px-3 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 rounded-lg transition-all font-medium text-xs border border-purple-600/30"
                                            >
                                                Join as Interviewee
                                            </button>
                                            <button
                                                onClick={() => handleJoinRoom(room.id, 'interviewer')}
                                                className="flex-1 px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded-lg transition-all font-medium text-xs border border-blue-600/30"
                                            >
                                                Join as Interviewer
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-8 max-w-2xl mx-auto">
                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-slate-200">
                            <Users className="w-5 h-5 text-purple-400" />
                            Create Private Practice Room
                        </h2>

                        <form onSubmit={handleCreateRoom} className="space-y-5">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2 font-medium">Room Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. My Practice Session"
                                    value={roomForm.title}
                                    onChange={(e) => setRoomForm({ ...roomForm, title: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2 font-medium">Description (Optional)</label>
                                <textarea
                                    placeholder="Describe what you want to practice..."
                                    value={roomForm.description}
                                    onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2 font-medium">Max Participants</label>
                                <select
                                    value={roomForm.maxParticipants}
                                    onChange={(e) => setRoomForm({ ...roomForm, maxParticipants: parseInt(e.target.value) })}
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                >
                                    <option value={2}>2 (One-on-One)</option>
                                    <option value={3}>3</option>
                                    <option value={4}>4</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={creatingRoom}
                                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {creatingRoom ? 'Creating...' : 'Create Room'}
                            </button>
                        </form>

                        <div className="mt-8 pt-8 border-t border-slate-800">
                            <h3 className="text-lg font-semibold mb-4 text-slate-200">Join by Room Code</h3>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Enter room code"
                                    value={roomCode}
                                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                                    className="flex-1 px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm uppercase"
                                />
                                <button
                                    onClick={handleJoinByCode}
                                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all font-medium text-sm"
                                >
                                    Join
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
