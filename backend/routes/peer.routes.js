import express from 'express'
import { supabase } from '../config/database.js'

const router = express.Router()

// Note: We use the service role Supabase client which bypasses RLS
// This is safe because the backend middleware (authenticateUser) already verifies
// that the user is authenticated before these routes are called

// Diagnostic endpoint to test RLS bypass (remove in production)
router.get('/test-rls', async (req, res) => {
    try {
        // Try to insert a test record (this should work with service role key)
        const testData = {
            creator_id: req.userId || '00000000-0000-0000-0000-000000000000',
            title: 'Test Room',
            description: 'Test',
            is_public: false,
            max_participants: 2
        }
        
        const { data, error } = await supabase
            .from('peer_rooms')
            .insert(testData)
            .select()
            .single()
        
        if (error) {
            return res.json({
                success: false,
                error: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint,
                message: 'RLS is being enforced. Check that SUPABASE_SERVICE_ROLE_KEY is set correctly.'
            })
        }
        
        // Clean up test record
        await supabase
            .from('peer_rooms')
            .delete()
            .eq('id', data.id)
        
        res.json({
            success: true,
            message: 'RLS is bypassed correctly. Service role key is working.',
            testRecord: data
        })
    } catch (error) {
        res.json({
            success: false,
            error: error.message,
            message: 'Error testing RLS bypass'
        })
    }
})

// Get all public rooms
router.get('/rooms', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('peer_rooms')
            .select(`
                *,
                peer_room_participants (
                    user_id,
                    role
                )
            `)
            .eq('is_public', true)
            .eq('status', 'waiting')
            .order('created_at', { ascending: false })

        if (error) throw error

        // Format the response
        const rooms = data.map(room => ({
            id: room.id,
            title: room.title,
            description: room.description,
            userCount: room.current_participants,
            maxParticipants: room.max_participants,
            createdBy: room.creator_id,
            createdAt: room.created_at,
            participants: room.peer_room_participants || []
        }))

        res.json({ success: true, data: rooms })
    } catch (error) {
        console.error('Error fetching rooms:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Create a new room
router.post('/rooms', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { title, description, isPublic, maxParticipants, roomCode } = req.body

        // Generate room code if not provided for private rooms
        const finalRoomCode = !isPublic && !roomCode
            ? Math.random().toString(36).substring(2, 8).toUpperCase()
            : roomCode

        const { data, error } = await supabase
            .from('peer_rooms')
            .insert({
                creator_id: userId,
                title,
                description,
                is_public: isPublic !== false,
                max_participants: maxParticipants || 2,
                room_code: !isPublic ? finalRoomCode : null
            })
            .select()
            .single()

        if (error) {
            console.error('Supabase insert error:', error)
            console.error('Error details:', JSON.stringify(error, null, 2))
            console.error('User ID:', userId)
            console.error('Room data:', { title, description, is_public: isPublic !== false, max_participants: maxParticipants || 2 })
            throw error
        }

        // Add creator as participant
        await supabase
            .from('peer_room_participants')
            .insert({
                room_id: data.id,
                user_id: userId,
                role: 'interviewee'
            })

        // Update participant count
        await supabase
            .from('peer_rooms')
            .update({ current_participants: 1 })
            .eq('id', data.id)

        res.json({ success: true, data })
    } catch (error) {
        console.error('Error creating room:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Join a room
router.post('/rooms/:roomId/join', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { roomId } = req.params
        const { role } = req.body

        // Check if room exists and has space
        const { data: room, error: roomError } = await supabase
            .from('peer_rooms')
            .select('*')
            .eq('id', roomId)
            .single()

        if (roomError) throw roomError
        if (!room) {
            return res.status(404).json({ success: false, error: 'Room not found' })
        }

        if (room.current_participants >= room.max_participants) {
            return res.status(400).json({ success: false, error: 'Room is full' })
        }

        // Check if user is already in the room
        const { data: existing } = await supabase
            .from('peer_room_participants')
            .select('*')
            .eq('room_id', roomId)
            .eq('user_id', userId)
            .single()

        if (existing) {
            return res.json({ success: true, data: { alreadyJoined: true } })
        }

        // Add participant
        const { data: participant, error: participantError } = await supabase
            .from('peer_room_participants')
            .insert({
                room_id: roomId,
                user_id: userId,
                role: role || 'interviewee'
            })
            .select()
            .single()

        if (participantError) throw participantError

        // Update participant count
        await supabase
            .from('peer_rooms')
            .update({
                current_participants: room.current_participants + 1,
                status: room.current_participants + 1 >= room.max_participants ? 'active' : 'waiting'
            })
            .eq('id', roomId)

        res.json({ success: true, data: participant })
    } catch (error) {
        console.error('Error joining room:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Leave a room
router.post('/rooms/:roomId/leave', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { roomId } = req.params

        // Remove participant
        const { error } = await supabase
            .from('peer_room_participants')
            .delete()
            .eq('room_id', roomId)
            .eq('user_id', userId)

        if (error) throw error

        // Update participant count
        const { data: room } = await supabase
            .from('peer_rooms')
            .select('current_participants')
            .eq('id', roomId)
            .single()

        if (room) {
            await supabase
                .from('peer_rooms')
                .update({
                    current_participants: Math.max(0, room.current_participants - 1),
                    status: 'waiting'
                })
                .eq('id', roomId)
        }

        res.json({ success: true })
    } catch (error) {
        console.error('Error leaving room:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Get room details
router.get('/rooms/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params

        const { data: roomData, error } = await supabase
            .from('peer_rooms')
            .select(`
                *,
                peer_room_participants (
                    user_id,
                    role,
                    joined_at
                )
            `)
            .eq('id', roomId)
            .single()

        if (error) throw error

        // Get user profiles separately
        const participantIds = roomData.peer_room_participants?.map(p => p.user_id) || []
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

        // Merge user profiles with participants
        const data = {
            ...roomData,
            peer_room_participants: roomData.peer_room_participants?.map(p => ({
                ...p,
                user_profiles: userProfiles[p.user_id] || null
            })) || []
        }

        res.json({ success: true, data })
    } catch (error) {
        console.error('Error fetching room:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Join room by code (for private rooms)
router.post('/rooms/join-by-code', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { roomCode, role } = req.body

        // Find room by code
        const { data: room, error: roomError } = await supabase
            .from('peer_rooms')
            .select('*')
            .eq('room_code', roomCode)
            .single()

        if (roomError || !room) {
            return res.status(404).json({ success: false, error: 'Invalid room code' })
        }

        // Use the join endpoint logic
        if (room.current_participants >= room.max_participants) {
            return res.status(400).json({ success: false, error: 'Room is full' })
        }

        // Check if already joined
        const { data: existing } = await supabase
            .from('peer_room_participants')
            .select('*')
            .eq('room_id', room.id)
            .eq('user_id', userId)
            .single()

        if (existing) {
            return res.json({ success: true, data: { roomId: room.id, alreadyJoined: true } })
        }

        // Add participant
        await supabase
            .from('peer_room_participants')
            .insert({
                room_id: room.id,
                user_id: userId,
                role: role || 'interviewee'
            })

        // Update count
        await supabase
            .from('peer_rooms')
            .update({
                current_participants: room.current_participants + 1,
                status: room.current_participants + 1 >= room.max_participants ? 'active' : 'waiting'
            })
            .eq('id', room.id)

        res.json({ success: true, data: { roomId: room.id } })
    } catch (error) {
        console.error('Error joining by code:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Submit peer meeting score
router.post('/rooms/:roomId/score', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { roomId } = req.params
        const { ratedUserId, overallScore, communicationScore, technicalScore, problemSolvingScore, feedbackText } = req.body

        // Validate required fields
        if (!ratedUserId || overallScore === undefined) {
            return res.status(400).json({ success: false, error: 'Missing required fields' })
        }

        // Verify user is a participant in the room
        const { data: participant } = await supabase
            .from('peer_room_participants')
            .select('*')
            .eq('room_id', roomId)
            .eq('user_id', userId)
            .single()

        if (!participant) {
            return res.status(403).json({ success: false, error: 'You are not a participant in this room' })
        }

        // Verify rated user is also a participant
        const { data: ratedParticipant } = await supabase
            .from('peer_room_participants')
            .select('*')
            .eq('room_id', roomId)
            .eq('user_id', ratedUserId)
            .single()

        if (!ratedParticipant) {
            return res.status(400).json({ success: false, error: 'Rated user is not a participant in this room' })
        }

        // Prevent self-rating
        if (userId === ratedUserId) {
            return res.status(400).json({ success: false, error: 'Cannot rate yourself' })
        }

        // Insert or update score (upsert)
        const { data, error } = await supabase
            .from('peer_meeting_scores')
            .upsert({
                room_id: roomId,
                rated_user_id: ratedUserId,
                rater_user_id: userId,
                overall_score: overallScore,
                communication_score: communicationScore || null,
                technical_score: technicalScore || null,
                problem_solving_score: problemSolvingScore || null,
                feedback_text: feedbackText || null
            }, {
                onConflict: 'room_id,rated_user_id,rater_user_id'
            })
            .select()
            .single()

        if (error) throw error

        res.json({ success: true, data })
    } catch (error) {
        console.error('Error submitting score:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

// Get scores for a room
router.get('/rooms/:roomId/scores', async (req, res) => {
    try {
        const userId = req.userId || req.user?.id
        const { roomId } = req.params

        // Verify user is a participant
        const { data: participant } = await supabase
            .from('peer_room_participants')
            .select('*')
            .eq('room_id', roomId)
            .eq('user_id', userId)
            .single()

        if (!participant) {
            return res.status(403).json({ success: false, error: 'You are not a participant in this room' })
        }

        // Get all scores for this room
        const { data: scores, error } = await supabase
            .from('peer_meeting_scores')
            .select('*')
            .eq('room_id', roomId)

        if (error) throw error

        res.json({ success: true, data: scores || [] })
    } catch (error) {
        console.error('Error fetching scores:', error)
        res.status(500).json({ success: false, error: error.message })
    }
})

export default router

