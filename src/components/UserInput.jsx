// components/UserInput.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useTTS } from "./hooks/useTTS";
import { useChatbot } from "./hooks/useChatbot";
import debounce from "lodash.debounce";
import ErrorDisplay from "./ErrorDisplay";
import { speakText } from "../utils/tts";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";

const parseBool = (val, fallback = true) => {
	if (val === null || val === undefined) return fallback;
	if (typeof val === "string") {
		return !(val === "false" || val === "0");
	}
	return Boolean(val);
};

const UserInput = ({ setResponse, isChatbotReady, setIsChatbotReady }) => {
	// safe window usage (only client side)
	const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
	const initialShowSettings = parseBool(urlParams.get("showSettings"), true);

	const [visible, setVisible] = useState(initialShowSettings);
	const [settings, setSettings] = useState({
		job_title: urlParams.get("job_title") || "Software Engineer",
		company_name: urlParams.get("company_name") || "Google",
		interviewer_name: urlParams.get("interviewer_name") || "Sarah",
		interviewer_surname: urlParams.get("interviewer_surname") || "Johnson",
		my_name: urlParams.get("my_name") || "You",
		my_surname: urlParams.get("my_surname") || "Candidate",
		language: "English",
		tts_voice: "en-US", // browser speechSynthesis voice fallback label
		speechLanguage: "en",
		link_to_resume: urlParams.get("link_to_resume") || "https://juledz.com/resume.pdf",
	});

	const { initChatbot, sendMessage, error } = useChatbot(setResponse, settings, setIsChatbotReady);

	const [speechText, setSpeechText] = useState("");
	const [listening, setListening] = useState(false);
	const [hasSentMessage, setHasSentMessage] = useState(false);

	const { startListening, stopListening, updateSpeechConfig } = useSpeechRecognition(
		settings.speechLanguage,
		settings.tts_voice,
		speechText,
		setSpeechText,
		setListening
	);

	const { speak } = useTTS();

	// stable debounced send (useCallback to avoid re-creating)
	const sendNow = useCallback(
		(message) => {
			if (!message || !message.trim()) return;
			if (listening) {
				stopListening();
			}
			sendMessage(message.trim());
			setSpeechText("");
			// speak the bot's reply later when response arrives (your chatbot service handles that)
		},
		[listening, stopListening, sendMessage]
	);

	const debouncedSendMessage = useRef(debounce((msg) => sendNow(msg), 500)).current;

	const toggleListening = () => {
		if (listening) {
			stopListening();
		} else {
			setHasSentMessage(false);
			startListening();
		}
	};

	const inputRef = useRef(null);

	useEffect(() => {
		if (listening && inputRef.current) inputRef.current.focus();
	}, [listening]);

	// Auto-send when recognition completes and we haven't already sent
	useEffect(() => {
		if (speechText && !listening && speechText.trim() !== "" && !hasSentMessage) {
			setHasSentMessage(true);
			debouncedSendMessage(speechText);
		}
	}, [speechText, listening, hasSentMessage, debouncedSendMessage]);

	// Focus reset if listening stops with no text
	useEffect(() => {
		if (!listening && speechText === "" && inputRef.current) {
			inputRef.current.focus();
		}
	}, [listening, speechText]);

	// handle Enter
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.key === "Enter") {
				if (speechText.trim() !== "") {
					setHasSentMessage(true);
					debouncedSendMessage(speechText);
					setSpeechText("");
				}
			}
		};
		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [speechText, debouncedSendMessage]);

	// sync speech config when settings change
	useEffect(() => {
		updateSpeechConfig(settings.speechLanguage, settings.tts_voice);
	}, [settings.speechLanguage, settings.tts_voice, updateSpeechConfig]);

	return (
		<div className="chatbotInputWrap">
			{isChatbotReady ? (
				<section className="chatbotInputContainer">
					<div className="chatbotInput" data-listening={listening}>
						<div className="chatbotInput_container">
							<form
								onSubmit={(e) => {
									e.preventDefault();
									if (speechText.trim()) {
										setHasSentMessage(true);
										debouncedSendMessage(speechText);
										setSpeechText("");
									}
								}}
							>
								<input
									value={speechText}
									ref={inputRef}
									onChange={(e) => setSpeechText(e.target.value)}
									placeholder={listening ? "Listening..." : "Type your answer or click mic to speak..."}
									disabled={listening}
								/>

								<button
									className="microphone"
									onClick={(e) => {
										e.preventDefault();
										toggleListening();
									}}
									type="button"
									title={listening ? "Stop recording" : "Start recording"}
								>
									<i className={`fa fa-microphone ${listening ? "listening" : ""}`} />
								</button>

								<button
									type="submit"
									onClick={(e) => {
										e.preventDefault();
										setHasSentMessage(true);
										debouncedSendMessage(speechText);
										setSpeechText("");
									}}
									title="Send message"
								>
									<i className="fa fa-paper-plane" />
								</button>
							</form>
						</div>
					</div>
				</section>
			) : (
				<ErrorDisplay error={error} />
			)}
		</div>
	);
};

export default UserInput;
