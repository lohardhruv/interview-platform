// Legacy server file - kept for backwards compatibility
// This file is maintained for the existing chatbot implementation

import express from "express";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { createServer } from "http";
import Chatbot from "./chatEngine.js";
import process from "process";

dotenv.config();

// Express
const app = express();

app.use(express.static("dist"));

// Socket.io
const server = createServer(app);
let io = null;
// Development
if (process.env.NODE_ENV === "production") {
	io = new Server(server);
} else {
	io = new Server(server, {
		cors: {
			origin: "*",
			methods: ["GET", "POST"],
		},
	});
}
// Chatbot
// If in production, save audio files to dist folder
const chatbot = new Chatbot(process.env.NODE_ENV === "production" ? "dist" : "public");

io.on("connection", (socket) => {
	console.log(`CONNECTED ${socket.id}`);

	socket.on("disconnect", (reason) => {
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
		console.log(`DISCONNECTED ${socket.id}: ${reason}`);
	});

	// Initialize the chatbot
	socket.on("init", (settings) => {
		settings = JSON.parse(JSON.stringify(settings));
		try {
			chatbot.initialize(settings, socket.id);
			socket.emit("responseInit", true);
			console.log(`INITIALIZED ${socket.id}`);
		} catch (err) {
			console.log(err);
			socket.emit("responseInit", false);
			console.log(`INIT FAILED ${socket.id}`);
		}
	});

	socket.on("message", (data) => {
		data = JSON.parse(JSON.stringify(data));
		console.log(`QUESTION (${socket.id}): ${data.question}`);
		async function chat() {
			try {
				const result = await chatbot.chat(data.question);
				const response = result.text;
				const feedback = result.feedback;
				console.log(`RESPONSE (${socket.id}): ${response}`);

				let speechData = null;
				try {
					speechData = await chatbot.textToSpeech(response);
					console.log(`AUDIO (${socket.id}): ${speechData.audioFilePath}`);
				} catch (speechError) {
					console.log(`SPEECH ERROR (${socket.id}): ${speechError.message || speechError}`);
					// Continue without audio if speech synthesis fails
					speechData = { audioFilePath: null, visemes: [] };
				}

				// Export chat after audio is generated (or attempted)
				await chatbot.exportChat();

				socket.emit("responseMessage", {
					response: response,
					speechData: speechData,
					feedback: feedback,
				});
			} catch (err) {
				console.log(`ERROR (${socket.id}): ${err}`);
				socket.emit("responseMessage", {
					response: "Sorry, I don't understand that.",
					speechData: null,
					feedback: null,
				});
			}
		}
		chat();
	});

	socket.on("getStats", async () => {
		try {
			const stats = chatbot.getOverallStats();
			socket.emit("responseStats", stats);
		} catch (err) {
			console.log(`ERROR getting stats (${socket.id}): ${err}`);
			socket.emit("responseStats", null);
		}
	});
});

io.on("disconnect", (socket) => {
	console.log(`DISCONNECTED ${socket.id}`);
	async function closeChatbot() {
		await chatbot.close();
	}
	closeChatbot();
});

const port = process.env.PORT || 5000;

server.listen(port, () => {
	console.log("server started at port " + port);
});
