import chatbotService from '../services/chatbot.service.js'

export const handleInterviewSocket = (socket, io) => {
    let userId = null
    let chatbot = null

    console.log(`Socket connected: ${socket.id}`)

    socket.on('disconnect', async (reason) => {
        console.log(`Socket disconnected: ${socket.id}, reason: ${reason}`)
        if (userId && chatbot) {
            await chatbot.close()
            chatbotService.removeChatbot(userId)
        }
        // Note: localStorage is a browser API, doesn't exist in Node.js
        // If global.localStorage exists (setup by chatbot), clear it
        // Check property descriptor to avoid triggering Node.js v25's built-in localStorage getter
        try {
            const descriptor = Object.getOwnPropertyDescriptor(global, 'localStorage')
            // Only access if it's a data property (not a getter) - meaning it was set by node-localstorage
            if (descriptor && descriptor.value && typeof descriptor.value.clear === 'function') {
                descriptor.value.clear()
            }
        } catch (error) {
            // Ignore errors when accessing localStorage
            console.warn('Could not clear localStorage:', error.message)
        }
    })

    socket.on('init-interview', async (data) => {
        try {
            userId = data.userId
            const settings = data.settings

            // Create or get chatbot instance
            chatbot = chatbotService.getChatbot(userId)

            if (!chatbot) {
                const publicPath = chatbotService.getPublicPath()
                chatbot = chatbotService.createChatbotInstance(userId, publicPath)
            }

            await chatbot.initialize(settings, socket.id)
            socket.emit('interview-initialized', { success: true })

            console.log(`Interview initialized for user: ${userId}`)
        } catch (error) {
            console.error('Init error:', error)
            socket.emit('interview-initialized', { success: false, error: error.message })
        }
    })

    socket.on('send-message', async (data) => {
        try {
            if (!chatbot) {
                socket.emit('error', { message: 'Chatbot not initialized' })
                return
            }

            const { question } = data
            console.log(`Question from ${userId}: ${question}`)

            const result = await chatbot.chat(question)

            let speechData = null
            try {
                speechData = await chatbot.textToSpeech(result.text)
            } catch (speechError) {
                console.error('Speech error:', speechError)
                speechData = { audioFilePath: null, visemes: [] }
            }

            await chatbot.exportChat()

            socket.emit('receive-message', {
                response: result.text,
                speechData,
                feedback: result.feedback
            })

        } catch (error) {
            console.error('Message error:', error)
            socket.emit('receive-message', {
                response: "Sorry, I encountered an error. Please try again.",
                speechData: null,
                feedback: null
            })
        }
    })

    socket.on('get-stats', async () => {
        try {
            if (!chatbot) {
                socket.emit('stats', null)
                return
            }

            const stats = chatbot.getOverallStats()
            socket.emit('stats', stats)
        } catch (error) {
            console.error('Stats error:', error)
            socket.emit('stats', null)
        }
    })
}

