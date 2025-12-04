import Chatbot from '../../chatEngine.js'
import process from 'process'

class ChatbotService {
    constructor() {
        this.chatbots = new Map() // Store multiple chatbot instances per user
    }

    createChatbotInstance(userId, publicPath) {
        const chatbot = new Chatbot(publicPath)
        this.chatbots.set(userId, chatbot)
        return chatbot
    }

    getChatbot(userId) {
        return this.chatbots.get(userId)
    }

    removeChatbot(userId) {
        const chatbot = this.chatbots.get(userId)
        if (chatbot) {
            chatbot.close()
            this.chatbots.delete(userId)
        }
    }

    getPublicPath() {
        return process.env.NODE_ENV === 'production' ? 'dist' : 'public'
    }
}

export default new ChatbotService()


