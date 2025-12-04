import express from 'express'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env from project root (go up one level from backend)
dotenv.config({ path: resolve(__dirname, '../.env') })
// Also try backend/.env as fallback
dotenv.config({ path: resolve(__dirname, '.env') })

// Import routes
import interviewRoutes from './routes/interview.routes.js'
import analyticsRoutes from './routes/analytics.routes.js'
import resumeRoutes from './routes/resume.routes.js'
import peerRoutes from './routes/peer.routes.js'

// Import middleware
import { errorHandler, notFound } from './middleware/error.middleware.js'
import { authenticateUser } from './middleware/auth.middleware.js'

// Import socket handlers
import { handleInterviewSocket } from './sockets/interview.socket.js'
import { handlePeerSocket } from './sockets/peer.socket.js'

const app = express()
const server = createServer(app)

// Configure Socket.io
const io = new Server(server, {
    cors: {
        origin: process.env.NODE_ENV === 'production'
            ? process.env.ALLOWED_ORIGIN
            : '*',
        methods: ['GET', 'POST']
    }
})

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static('dist'))
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/health', (req, res) => {
    res.json({ success: true, message: 'Server is running' })
})

// API Routes
app.use('/api/interviews', authenticateUser, interviewRoutes)
app.use('/api/analytics', authenticateUser, analyticsRoutes)
app.use('/api/resume', authenticateUser, resumeRoutes)
app.use('/api/peer', authenticateUser, peerRoutes)

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`New socket connection: ${socket.id}`)

    // Handle interview sockets
    handleInterviewSocket(socket, io)

    // Handle peer sockets
    handlePeerSocket(socket, io)
})

// Error handling
app.use(notFound)
app.use(errorHandler)

// Environment and port
const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`)
    console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`)
})

export { app, io }


