import { useState } from "react";
import { chatbotService } from "./chatbotService";
import { speakText } from "../../utils/tts";

export const useChatbot = (setResponse, settings, setIsChatbotReady) => {
	const initChatbot = async () => {
		try {
			await chatbotService.init(settings);
			setIsChatbotReady(true);
			return true;
		} catch (error) {
			setError(error);
			setIsChatbotReady(false);
			return false;
		}
	};

	const sendMessage = async (message) => {
		if (!message || message.trim() === "") {
			console.warn("⚠️ Empty message, not sending");
			return;
		}

		console.log("📤 Sending message: ", message);
		try {
			const response = await chatbotService.sendMessage(message);
			console.log("✅ Received response:", response);
			setResponse(response);
			console.log("📢 Speaking response:", response.response);
			speakText(response.response);
		} catch (error) {
			console.error("❌ Error sending message:", error);
			setResponse({
				response: "Sorry, I encountered an error. Please try again.",
				speechData: { audioFilePath: "", visemes: null },
				feedback: null
			});
		}
	};

	const [error, setError] = useState(null);

	return {
		initChatbot,
		sendMessage,
		error,
	};
};
