import { io } from "socket.io-client";

class ChatbotService {
	constructor() {
		// Production
		// this.socket = io();

		// Development
		this.socket = io("http://localhost:5000", {
			reconnection: true,
			reconnectionDelay: 1000,
			reconnectionAttempts: 5,
			timeout: 20000
		});

		// Add connection event listeners for debugging
		this.socket.on("connect", () => {
			console.log("✅ Socket connected:", this.socket.id);
		});

		this.socket.on("disconnect", (reason) => {
			console.log("❌ Socket disconnected:", reason);
		});

		this.socket.on("connect_error", (error) => {
			console.error("❌ Socket connection error:", error);
		});
	}

	async init(settings) {
		console.log("🚀 Initializing chatbot with settings:", settings);

		// Get user ID from Supabase auth
		const supabase = (await import('../../lib/supabase.js')).supabase;
		const { data: { user } } = await supabase.auth.getUser();
		const userId = user?.id;

		if (!userId) {
			throw new Error("User not authenticated");
		}

		console.log("👤 User ID:", userId);
		console.log("🔌 Socket connected:", this.socket.connected);

		// Ensure socket is connected
		if (!this.socket.connected) {
			console.log("🔄 Connecting socket...");
			this.socket.connect();
			// Wait for connection
			await new Promise((resolve) => {
				if (this.socket.connected) {
					resolve();
				} else {
					this.socket.once("connect", resolve);
					setTimeout(resolve, 2000); // Max 2 second wait
				}
			});
		}

		this.socket.emit("init-interview", {
			userId,
			settings
		});

		console.log("📤 Sent init-interview event, waiting for response...");

		let response = await new Promise((resolve, reject) => {
			const timeout = setTimeout(() => {
				this.socket.off("interview-initialized", handleResponse);
				console.error("⏱️ Initialization timeout");
				reject(new Error("Chatbot initialization timeout"));
			}, 30000); // 30 second timeout

			const handleResponse = (data) => {
				clearTimeout(timeout);
				this.socket.off("interview-initialized", handleResponse);
				console.log("📥 Received initialization response:", data);
				if (data.success) {
					resolve(data);
				} else {
					reject(new Error(data.error || "Chatbot initialization failed"));
				}
			};
			this.socket.on("interview-initialized", handleResponse);
		});

		return response;
	}

	async sendMessage(message) {
		console.log("📤 Sending message to backend:", message);
		console.log("🔌 Socket connected:", this.socket.connected);

		if (!this.socket.connected) {
			console.error("❌ Socket not connected, attempting to reconnect...");
			this.socket.connect();
			// Wait a bit for connection
			await new Promise(resolve => setTimeout(resolve, 1000));
		}

		this.socket.emit("send-message", { question: message });

		let response = await new Promise((resolve, reject) => {
			const timeout = setTimeout(() => {
				this.socket.off("receive-message", handleResponse);
				console.error("⏱️ Message timeout - no response from backend");
				reject(new Error("Message timeout - no response from backend"));
			}, 30000); // 30 second timeout

			const handleResponse = (response) => {
				clearTimeout(timeout);
				this.socket.off("receive-message", handleResponse);
				console.log("📥 Received response from backend:", response);
				if (response) {
					resolve(response);
				} else {
					reject(new Error("Empty response from backend"));
				}
			};

			this.socket.on("receive-message", handleResponse);

			// Also listen for errors
			const handleError = (error) => {
				clearTimeout(timeout);
				this.socket.off("error", handleError);
				console.error("❌ Socket error:", error);
				reject(new Error(error.message || "Socket error"));
			};
			this.socket.on("error", handleError);
		});

		return response;
	}

	async getStats() {
		this.socket.emit("get-stats");

		let response = await new Promise((resolve, reject) => {
			const handleResponse = (response) => {
				this.socket.off("stats", handleResponse);
				if (response) {
					resolve(response);
				} else {
					reject(response);
				}
			};
			this.socket.on("stats", handleResponse);
		});

		return response;
	}
}

export const chatbotService = new ChatbotService();
