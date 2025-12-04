import { supabase } from '../config/database.js'

// Map to track userId to socketId for WebRTC signaling
const userIdToSocketMap = new Map()

export const handlePeerSocket = (socket, io) => {
    let currentRoomId = null
    let userId = null

    console.log(`Peer socket connected: ${socket.id}`)

    socket.on('join-peer-room', async (data) => {
        try {
            const { roomId, user } = data
            userId = user?.id

            if (!roomId || !userId) {
                socket.emit('peer-error', { message: 'Missing roomId or userId' })
                return
            }
            
            // Store userId to socketId mapping
            userIdToSocketMap.set(userId, socket.id)

            // Verify user is a participant
            const { data: participant } = await supabase
                .from('peer_room_participants')
                .select('*')
                .eq('room_id', roomId)
                .eq('user_id', userId)
                .single()

            if (!participant) {
                socket.emit('peer-error', { message: 'You are not a participant in this room' })
                return
            }

            currentRoomId = roomId
            socket.join(`peer-room-${roomId}`)

            // Get room details
            const { data: roomData } = await supabase
                .from('peer_rooms')
                .select(`
                    *,
                    peer_room_participants (
                        user_id,
                        role
                    )
                `)
                .eq('id', roomId)
                .single()

            // Get user profiles separately
            const participantIds = roomData?.peer_room_participants?.map(p => p.user_id) || []
            let userProfiles = {}
            
            if (participantIds.length > 0) {
                const { data: profiles } = await supabase
                    .from('user_profiles')
                    .select('id, full_name, email')
                    .in('id', participantIds)
                
                if (profiles) {
                    profiles.forEach(profile => {
                        userProfiles[profile.id] = profile
                    })
                }
            }

            const room = roomData ? {
                ...roomData,
                peer_room_participants: roomData.peer_room_participants?.map(p => ({
                    ...p,
                    user_profiles: userProfiles[p.user_id] || null
                })) || []
            } : null

            // Notify ALL users in the room (including the new joiner) with updated state
            // This ensures everyone has the latest participant list
            io.to(`peer-room-${roomId}`).emit('peer-joined', {
                userId,
                room: room
            })

            // Also send room state to the new user for initial setup
            socket.emit('peer-room-state', {
                room,
                participants: room?.peer_room_participants || []
            })
            
            // Send updated state to all other users in the room
            socket.to(`peer-room-${roomId}`).emit('peer-room-updated', {
                room,
                participants: room?.peer_room_participants || []
            })

            console.log(`User ${userId} joined peer room ${roomId}`)
        } catch (error) {
            console.error('Error joining peer room:', error)
            socket.emit('peer-error', { message: error.message })
        }
    })

    socket.on('leave-peer-room', async () => {
        if (currentRoomId) {
            socket.leave(`peer-room-${currentRoomId}`)
            socket.to(`peer-room-${currentRoomId}`).emit('peer-left', { userId })
            currentRoomId = null
        }
    })

    socket.on('peer-message', async (data) => {
        try {
            const { message, roomId } = data

            if (!currentRoomId || currentRoomId !== roomId) {
                socket.emit('peer-error', { message: 'Not in this room' })
                return
            }

            // Broadcast message to all in the room
            io.to(`peer-room-${roomId}`).emit('peer-message-received', {
                userId,
                message,
                timestamp: new Date().toISOString()
            })
        } catch (error) {
            console.error('Error sending peer message:', error)
            socket.emit('peer-error', { message: error.message })
        }
    })

    socket.on('peer-ready', async (data) => {
        try {
            const { roomId, ready } = data

            if (!currentRoomId || currentRoomId !== roomId) {
                return
            }

            // Notify others
            socket.to(`peer-room-${roomId}`).emit('peer-ready-state', {
                userId,
                ready
            })
        } catch (error) {
            console.error('Error setting ready state:', error)
        }
    })

    // WebRTC signaling handlers
    socket.on('webrtc-offer', async (data) => {
        try {
            const { roomId, offer, toUserId } = data

            if (!currentRoomId || currentRoomId !== roomId) {
                return
            }

            // Verify user is in the room
            const { data: participant } = await supabase
                .from('peer_room_participants')
                .select('*')
                .eq('room_id', roomId)
                .eq('user_id', userId)
                .single()

            if (!participant) {
                return
            }

            // Forward offer to target user
            const targetSocketId = userIdToSocketMap.get(toUserId)
            if (targetSocketId) {
                const targetSocket = io.sockets.sockets.get(targetSocketId)
                if (targetSocket && targetSocket.rooms.has(`peer-room-${roomId}`)) {
                    targetSocket.emit('webrtc-offer', {
                        offer,
                        fromUserId: userId
                    })
                }
            }
        } catch (error) {
            console.error('Error handling WebRTC offer:', error)
        }
    })

    socket.on('webrtc-answer', async (data) => {
        try {
            const { roomId, answer, toUserId } = data

            if (!currentRoomId || currentRoomId !== roomId) {
                return
            }

            // Verify user is in the room
            const { data: participant } = await supabase
                .from('peer_room_participants')
                .select('*')
                .eq('room_id', roomId)
                .eq('user_id', userId)
                .single()

            if (!participant) {
                return
            }

            // Forward answer to target user
            const targetSocketId = userIdToSocketMap.get(toUserId)
            if (targetSocketId) {
                const targetSocket = io.sockets.sockets.get(targetSocketId)
                if (targetSocket && targetSocket.rooms.has(`peer-room-${roomId}`)) {
                    targetSocket.emit('webrtc-answer', {
                        answer,
                        fromUserId: userId
                    })
                }
            }
        } catch (error) {
            console.error('Error handling WebRTC answer:', error)
        }
    })

    socket.on('webrtc-ice-candidate', async (data) => {
        try {
            const { roomId, candidate, toUserId } = data

            if (!currentRoomId || currentRoomId !== roomId) {
                return
            }

            // Verify user is in the room
            const { data: participant } = await supabase
                .from('peer_room_participants')
                .select('*')
                .eq('room_id', roomId)
                .eq('user_id', userId)
                .single()

            if (!participant) {
                return
            }

            // Forward ICE candidate to target user
            const targetSocketId = userIdToSocketMap.get(toUserId)
            if (targetSocketId) {
                const targetSocket = io.sockets.sockets.get(targetSocketId)
                if (targetSocket && targetSocket.rooms.has(`peer-room-${roomId}`)) {
                    targetSocket.emit('webrtc-ice-candidate', {
                        candidate,
                        fromUserId: userId
                    })
                }
            }
        } catch (error) {
            console.error('Error handling WebRTC ICE candidate:', error)
        }
    })

    socket.on('disconnect', async () => {
        if (currentRoomId && userId) {
            socket.to(`peer-room-${currentRoomId}`).emit('peer-left', { userId })
        }
        // Clean up userId mapping
        if (userId) {
            userIdToSocketMap.delete(userId)
        }
        console.log(`Peer socket disconnected: ${socket.id}`)
    })
}

