import { useEffect, useRef, useState } from "react";

export const useSpeechRecognition = (speechLanguage, tts_voice, speechText, setSpeechText, setListening) => {
	const recognitionRef = useRef(null);
	const synthRef = useRef(window.speechSynthesis);
	const [isInitialized, setIsInitialized] = useState(false);
	const retryCountRef = useRef(0);
	const maxRetries = 2;

	useEffect(() => {
		// Check if Speech Recognition is supported
		const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

		if (!SpeechRecognition) {
			console.error("Speech Recognition not supported in this browser. Please use Chrome, Edge, or Safari.");
			return;
		}

		try {
			// Initialize Speech Recognition
			const recognition = new SpeechRecognition();
			recognition.continuous = false;
			recognition.interimResults = true;
			recognition.lang = speechLanguage || 'en-US';
			recognition.maxAlternatives = 1;

			recognitionRef.current = recognition;
			setIsInitialized(true);
			console.log("Speech recognition initialized successfully");

			// Load voices for speech synthesis
			const loadVoices = () => {
				const voices = synthRef.current.getVoices();
				console.log(`Loaded ${voices.length} voices`);
			};

			// Voices might load asynchronously
			if (synthRef.current.getVoices().length > 0) {
				loadVoices();
			}
			synthRef.current.onvoiceschanged = loadVoices;

		} catch (error) {
			console.error("Failed to initialize speech recognition:", error);
		}

		return () => {
			if (recognitionRef.current) {
				try {
					recognitionRef.current.stop();
				} catch (e) {
					// Ignore errors on cleanup
				}
			}
		};
	}, [speechLanguage]);

	const updateSpeechConfig = (newSpeechLanguage, newTtsVoice) => {
		if (recognitionRef.current) {
			recognitionRef.current.lang = newSpeechLanguage || 'en-US';
			console.log(`Updated speech language to: ${newSpeechLanguage}`);
		}
	};

	const startListening = () => {
		if (!recognitionRef.current) {
			console.error("Speech recognition not initialized. Please refresh the page.");
			alert("Speech recognition is not available. Please ensure you're using Chrome, Edge, or Safari and have granted microphone permissions.");
			return;
		}

		if (!isInitialized) {
			console.error("Speech recognition is still initializing...");
			return;
		}

		// Check network connectivity
		if (!navigator.onLine) {
			alert("Speech recognition requires an internet connection. Please check your connection and try again.");
			return;
		}

		console.log("Starting speech recognition...");
		setListening(true);
		setSpeechText(""); // Clear previous text

		recognitionRef.current.onstart = () => {
			console.log("Speech recognition started");
		};

		recognitionRef.current.onresult = (event) => {
			let interimTranscript = '';
			let finalTranscript = '';

			for (let i = event.resultIndex; i < event.results.length; i++) {
				const transcript = event.results[i][0].transcript;
				if (event.results[i].isFinal) {
					finalTranscript += transcript;
				} else {
					interimTranscript += transcript;
				}
			}

			// Show interim results as user speaks
			if (interimTranscript) {
				setSpeechText(interimTranscript);
			}

			// Set final result
			if (finalTranscript) {
				setSpeechText(finalTranscript);
				console.log("Final transcript:", finalTranscript);
			}
		};

		recognitionRef.current.onerror = (event) => {
			console.error('Speech recognition error:', event.error);
			setListening(false);

			switch (event.error) {
				case 'no-speech':
					console.log('No speech detected - please try again');
					break;
				case 'audio-capture':
					alert('No microphone found. Please ensure your microphone is connected and permissions are granted.');
					break;
				case 'not-allowed':
					alert('Microphone permission denied. Please enable microphone access in your browser settings.');
					break;
				case 'network':
					console.warn('Network error - Speech recognition requires internet connection. Please check your connection and try again.');
					// Don't show alert for network errors as they can be temporary
					break;
				case 'aborted':
					console.log('Speech recognition aborted');
					break;
				default:
					console.error('Speech recognition error:', event.error);
			}
		};

		recognitionRef.current.onend = () => {
			console.log("Speech recognition ended");
			setListening(false);
		};

		try {
			recognitionRef.current.start();
			retryCountRef.current = 0; // Reset retry count on successful start
		} catch (error) {
			console.error('Error starting recognition:', error);
			setListening(false);

			// If already started, stop and restart
			if (error.message && error.message.includes('already started')) {
				try {
					recognitionRef.current.stop();
					setTimeout(() => {
						if (recognitionRef.current && retryCountRef.current < maxRetries) {
							retryCountRef.current++;
							recognitionRef.current.start();
						}
					}, 100);
				} catch (e) {
					console.error('Failed to restart recognition:', e);
				}
			}
		}
	};

	const stopListening = () => {
		console.log("Stopping speech recognition...");
		if (recognitionRef.current) {
			try {
				recognitionRef.current.stop();
			} catch (error) {
				console.error('Error stopping recognition:', error);
			}
		}
		setListening(false);
	};

	// Text-to-Speech using Web Speech API
	const speakText = (text, voiceName = null) => {
		return new Promise((resolve, reject) => {
			if (!synthRef.current) {
				reject(new Error("Speech synthesis not supported"));
				return;
			}

			// Cancel any ongoing speech
			synthRef.current.cancel();

			const utterance = new SpeechSynthesisUtterance(text);

			// Get available voices
			let voices = synthRef.current.getVoices();

			// If voices aren't loaded yet, wait for them
			if (voices.length === 0) {
				synthRef.current.onvoiceschanged = () => {
					voices = synthRef.current.getVoices();
					setVoiceAndSpeak();
				};
			} else {
				setVoiceAndSpeak();
			}

			function setVoiceAndSpeak() {
				// Try to find matching voice
				if (voiceName) {
					const voice = voices.find(v =>
						v.name.includes(voiceName) ||
						v.lang.includes(voiceName.split('-')[0])
					);
					if (voice) {
						utterance.voice = voice;
					}
				} else {
					// Default to English voice
					const defaultVoice = voices.find(v => v.lang.startsWith('en'));
					if (defaultVoice) {
						utterance.voice = defaultVoice;
					}
				}

				utterance.rate = 1.0;
				utterance.pitch = 1.0;
				utterance.volume = 1.0;

				utterance.onend = () => {
					console.log("Speech synthesis completed");
					resolve();
				};

				utterance.onerror = (error) => {
					console.error('Speech synthesis error:', error);
					reject(error);
				};

				try {
					synthRef.current.speak(utterance);
				} catch (error) {
					console.error('Failed to start speech synthesis:', error);
					reject(error);
				}
			}
		});
	};

	// Stop any ongoing speech
	const stopSpeaking = () => {
		if (synthRef.current) {
			synthRef.current.cancel();
		}
	};

	return {
		startListening,
		stopListening,
		updateSpeechConfig,
		speakText,
		stopSpeaking,
		isInitialized
	};
};