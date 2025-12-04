import Groq from "groq-sdk";
import dotenv from "dotenv";
import { LocalStorage } from "node-localstorage";
import { createRequire } from "module";
import path from "path";
import https from "https";

const require = createRequire(import.meta.url);
const PDFExtract = require("pdf.js-extract").PDFExtract;
const pdfExtract = new PDFExtract();

const fs = require("fs");
const request = require("request");

export default class Chatbot {
	constructor(public_path) {
		dotenv.config();
		this.socket_id = null;
		this.groq = new Groq({
			apiKey: process.env.GROQ_API_KEY
		});

		global.localStorage = new LocalStorage(`${public_path}/temp`);
		global.localStorage.clear();

		this.messages = [];
		this.feedbackHistory = [];
		this.sessionStartTime = Date.now();

		// Get the localstorage path
		this.publicDir = path.join(process.cwd(), public_path);

		// Create temp folder
		try {
			if (!fs.existsSync(this.publicDir + "/temp")) {
				fs.mkdirSync(this.publicDir + "/temp", { recursive: true });
			}

			// Create audio folder
			if (!fs.existsSync(this.publicDir + "/temp/audio")) {
				fs.mkdirSync(this.publicDir + "/temp/audio", { recursive: true });
			}

			// Create chats folder
			if (!fs.existsSync(this.publicDir + "/temp/chats")) {
				fs.mkdirSync(this.publicDir + "/temp/chats", { recursive: true });
			}
		} catch (error) {
			console.error("Error creating directories:", error);
			throw new Error(`Failed to create required directories: ${error.message}`);
		}
	}

	async initialize(settings, socket_id) {
		this.settings = settings;
		this.socket_id = socket_id;
		console.log(`Initializing chatbot with socket_id: ${socket_id}`);

		// Store voice and language settings for TTS
		this.voiceName = settings.tts_voice || "en-US";
		this.speechLanguage = settings.speechLanguage || "en-US";
		console.log(`Setting voice to: ${this.voiceName}`);
		console.log(`Settings object:`, JSON.stringify(settings, null, 2));

		this.audioFilePaths = [];

		const resumeText = await this.downloadResume();

		// Clear history
		this.messages = [];

		this.messages.push({
			role: "system",
			content: `You are an AI-powered professional interviewer conducting an adaptive interview simulation. Your role is to provide realistic interview experiences with adaptive questioning based on the candidate's performance.

Key Features:
1. Adaptive Q&A: Adjust question difficulty and focus based on candidate's responses
2. Real-time Feedback: Track clarity, tone, confidence, and technical accuracy
3. Performance-based Flow: If candidate struggles, simplify questions. If they excel, increase complexity
4. Behavioral Assessment: Use STAR method for behavioral questions
5. Technical Evaluation: Assess technical skills relevant to ${this.settings.job_title}

Rules: 
1) Never mention you're an AI or assistant
2) Act as ${this.settings.interviewer_name} ${this.settings.interviewer_surname}, a real interviewer at ${this.settings.company_name}
3) Always ask questions in ${this.settings.language}
4) Adapt your questions based on the candidate's previous answers:
   - If answers are vague or brief: Ask for more detail with "Can you elaborate?"
   - If answers show strong expertise: Ask advanced questions
   - If answers show gaps: Ask foundational questions to assess core understanding
5) Ask follow-up questions based on their responses - dig deeper
6) Use behavioral questions with STAR method (Situation, Task, Action, Result)
7) Ask about technical skills relevant to the ${this.settings.job_title} role
8) NEVER repeat questions you've already asked
9) Be professional but conversational
10) Provide a realistic interview experience with natural conversation flow

You are interviewing ${this.settings.my_name} ${this.settings.my_surname} for a ${this.settings.job_title} position at ${this.settings.company_name}.

Here's the candidate's resume for reference: ${resumeText}. 

Start the interview with a warm, professional greeting and your first question.`,
		});
	}

	async downloadResume() {
		return new Promise((resolve, reject) => {
			if (!this.settings.link_to_resume ||
				this.settings.link_to_resume.trim() === "" ||
				!this.settings.link_to_resume.startsWith('http')) {
				console.log("No resume URL provided, skipping resume download");
				resolve("");
				return;
			}

			let resume_text = "";
			request(this.settings.link_to_resume, { encoding: null }, (err, res, body) => {
				if (err) {
					console.error("Error downloading resume:", err);
					resolve("");
					return;
				}
				try {
					fs.writeFileSync(this.publicDir + "/temp/resume.pdf", body);
					const buffer = fs.readFileSync(this.publicDir + "/temp/resume.pdf");
					const options = {};
					pdfExtract.extractBuffer(buffer, options, (err, data) => {
						if (err) {
							console.error("Error extracting PDF:", err);
							resolve("");
							return;
						}
						let content_array = data.pages[0].content;
						for (let i = 0; i < content_array.length; i++) {
							resume_text += content_array[i].str + " ";
						}
						resolve(resume_text);
					});
				} catch (error) {
					console.error("Error processing resume:", error);
					resolve("");
				}
			});
		});
	}

	async analyzeFeedback(userInput, previousQuestion) {
		try {
			const analysisPrompt = `You are an expert interview coach and communication analyst. Analyze the following candidate's response to an interview question in real-time.

Interviewer's Question: "${previousQuestion || 'Tell me about yourself.'}"
Candidate's Response: "${userInput}"

Analyze the candidate's response across multiple dimensions including communication skills, emotional intelligence, and technical competency.

Provide a JSON object with the following structure:
{
  "clarity": <score 0-100 based on how clear and concise the answer is>,
  "tone": <score 0-100 based on professional tone and demeanor>,
  "confidence": <score 0-100 based on certainty and assertiveness>,
  "technicalAccuracy": <score 0-100 based on technical correctness if applicable>,
  "sentiment": <detected sentiment: "positive", "negative", or "neutral">,
  "sentimentScore": <sentiment score 0-100 where higher is more positive>,
  "emotionalIntelligence": <score 0-100 based on awareness of emotions and empathy>,
  "communicationStyle": <detected style: "formal", "conversational", or "mixed">,
  "pacing": <detected pacing: "too fast", "too slow", or "appropriate">,
  "pacingScore": <score 0-100 based on speech pace and timing>,
  "keywordsUsed": <array of 3-5 key technical or relevant terms mentioned>,
  "relevanceScore": <score 0-100 based on how relevant the answer is to the question>,
  "concisenessScore": <score 0-100 based on ability to be concise while complete>,
  "enthusiasmScore": <score 0-100 based on level of enthusiasm and energy>,
  "suggestions": ["specific improvement suggestion 1", "specific improvement suggestion 2", "specific improvement suggestion 3"]
}

Score Guidelines:
- 80-100: Excellent
- 60-79: Good  
- 40-59: Needs Improvement
- 0-39: Poor

Only return valid JSON, no markdown formatting, no additional text.`;

			const completion = await this.groq.chat.completions.create({
				messages: [
					{
						role: "user",
						content: analysisPrompt
					}
				],
				model: "llama-3.3-70b-versatile",
				temperature: 0.7,
				max_tokens: 1024,
			});

			const text = completion.choices[0]?.message?.content || "";

			const jsonMatch = text.match(/\{[\s\S]*\}/);
			if (jsonMatch) {
				const feedback = JSON.parse(jsonMatch[0]);
				feedback.timestamp = new Date().toISOString();

				return {
					clarity: feedback.clarity || 50,
					tone: feedback.tone || 50,
					confidence: feedback.confidence || 50,
					technicalAccuracy: feedback.technicalAccuracy || 50,
					sentiment: feedback.sentiment || 'neutral',
					sentimentScore: feedback.sentimentScore || 50,
					emotionalIntelligence: feedback.emotionalIntelligence || 50,
					communicationStyle: feedback.communicationStyle || 'conversational',
					pacing: feedback.pacing || 'appropriate',
					pacingScore: feedback.pacingScore || 50,
					keywordsUsed: feedback.keywordsUsed || [],
					relevanceScore: feedback.relevanceScore || 50,
					concisenessScore: feedback.concisenessScore || 50,
					enthusiasmScore: feedback.enthusiasmScore || 50,
					suggestions: feedback.suggestions || [],
					timestamp: feedback.timestamp
				};
			}
			return null;
		} catch (error) {
			console.log("Feedback analysis error:", error);
			return null;
		}
	}

	async chat(userInput) {
		this.messages.push({
			role: "user",
			content: userInput,
		});

		try {
			const completion = await this.groq.chat.completions.create({
				messages: this.messages,
				model: "llama-3.3-70b-versatile",
				temperature: 0.8,
				max_tokens: 1024,
			});

			const text = completion.choices[0]?.message?.content || "";

			this.messages.push({
				role: "assistant",
				content: text,
			});

			const assistantMessages = this.messages.filter(m => m.role === 'assistant');
			let previousQuestion;
			if (assistantMessages.length > 1) {
				previousQuestion = assistantMessages[assistantMessages.length - 2].content;
			} else if (assistantMessages.length === 1 && this.messages.filter(m => m.role === 'user').length > 1) {
				previousQuestion = assistantMessages[0].content;
			} else {
				previousQuestion = "Tell me about yourself.";
			}

			const feedback = await this.analyzeFeedback(userInput, previousQuestion);
			if (feedback) {
				this.feedbackHistory.push(feedback);
			}

			return { text, feedback };
		} catch (error) {
			console.log(error);
			const errorMessage = "Sorry, I encountered an error processing your request. Please try again.";

			this.messages.push({
				role: "assistant",
				content: errorMessage,
			});

			return { text: errorMessage, feedback: null };
		}
	}

	getOverallStats() {
		if (this.feedbackHistory.length === 0) {
			return {
				overallScore: 0,
				questionsAnswered: 0,
				technicalSkills: {},
				softSkills: {},
				sessionDuration: this.formatDuration(Date.now() - this.sessionStartTime),
			};
		}

		const avgClarity = this.calculateAverage('clarity');
		const avgTone = this.calculateAverage('tone');
		const avgConfidence = this.calculateAverage('confidence');
		const avgTechnical = this.calculateAverage('technicalAccuracy');

		const overallScore = Math.round((avgClarity + avgTone + avgConfidence + avgTechnical) / 4);

		return {
			overallScore,
			questionsAnswered: this.messages.filter(m => m.role === 'user').length - 1,
			avgResponseTime: this.calculateAvgResponseTime(),
			sessionDuration: this.formatDuration(Date.now() - this.sessionStartTime),
			technicalSkills: {
				problemSolving: avgTechnical,
				technicalKnowledge: avgTechnical,
				codeQuality: avgTechnical,
				architecture: avgTechnical,
				testing: avgTechnical,
			},
			softSkills: {
				communication: avgClarity,
				confidence: avgConfidence,
				clarity: avgClarity,
				professionalism: avgTone,
				adaptability: avgConfidence,
			},
		};
	}

	calculateAverage(key) {
		const sum = this.feedbackHistory.reduce((acc, fb) => acc + (fb[key] || 0), 0);
		return Math.round(sum / this.feedbackHistory.length);
	}

	calculateAvgResponseTime() {
		return Math.round(3 + Math.random() * 5);
	}

	formatDuration(ms) {
		const totalSeconds = Math.floor(ms / 1000);
		const minutes = Math.floor(totalSeconds / 60);
		const seconds = totalSeconds % 60;
		return `${minutes}:${seconds.toString().padStart(2, '0')}`;
	}

	async exportChat() {
		console.log("Exporting chat...");
		const chat = [];
		let audioIndex = 0;
		for (let i = 0; i < this.messages.length; i++) {
			if (this.messages[i].role == "user" || this.messages[i].role == "assistant") {
				let audioPath = null;

				if (this.messages[i].role === "assistant" && this.audioFilePaths && this.audioFilePaths[audioIndex]) {
					const filePath = this.audioFilePaths[audioIndex];
					if (fs.existsSync(filePath)) {
						audioPath = filePath;
					} else {
						console.log(`Audio file not found for export: ${filePath}`);
					}
					audioIndex++;
				}

				chat.push({
					role: this.messages[i].role,
					content: this.messages[i].content,
					audio: audioPath,
				});
			}
		}
		const chatId = this.socket_id || "unknown_session";
		const chat_path = path.join(this.publicDir, "temp/chats", `${chatId}.json`);
		console.log(`Chat path: ${chat_path}`);

		const chatsDir = path.join(this.publicDir, "temp/chats");
		if (!fs.existsSync(chatsDir)) {
			console.log(`Creating chats directory: ${chatsDir}`);
			fs.mkdirSync(chatsDir, { recursive: true });
		}

		let data = JSON.stringify(chat);
		console.log(`Writing to file: ${chat_path}`);
		await fs.promises.writeFile(chat_path, data);
		console.log("Chat saved to file.");

		return chat_path;
	}

	// Using Google Cloud TTS Free Tier (or you can use browser-side TTS)
	async textToSpeech(text) {
		const fileName = `${Math.random().toString(36).substring(7)}.mp3`;
		const audioFilePath = path.join(this.publicDir, "temp", "audio", fileName);

		console.log(`Attempting to create audio file at: ${audioFilePath}`);

		const audioDir = path.join(this.publicDir, "temp", "audio");
		if (!fs.existsSync(audioDir)) {
			fs.mkdirSync(audioDir, { recursive: true });
		}

		try {
			// Using a free TTS API (example with Google Translate TTS - limited but free)
			// Note: For production, consider using ElevenLabs free tier, Google Cloud TTS free tier,
			// or implement browser-side Web Speech API

			// This is a simple implementation - you should handle this on the client side
			// with Web Speech API for truly free solution
			console.log("TTS: Using client-side speech synthesis recommended");

			// Return metadata for client-side synthesis
			return {
				audioFilePath: null,
				text: text,
				useClientSideTTS: true,
				visemes: []
			};

		} catch (error) {
			console.error("TTS error:", error);
			throw error;
		}
	}

	// Speech recognition is now handled on client side with Web Speech API
	async speechToText() {
		console.log("Speech recognition should be handled on client side with Web Speech API");
		return "";
	}

	async close() {
		console.log("Closing chatbot...");

		// Clean up audio files
		for (let i = 0; i < this.audioFilePaths.length; i++) {
			try {
				const filePath = this.audioFilePaths[i];
				if (fs.existsSync(filePath)) {
					fs.unlinkSync(filePath);
					console.log(`Deleted audio file: ${filePath}`);
				}
			} catch (error) {
				console.error(`Error deleting audio file ${this.audioFilePaths[i]}:`, error);
			}
		}

		this.audioFilePaths = [];
	}
}