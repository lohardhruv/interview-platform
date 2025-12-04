// hooks/useTTS.js
export function useTTS() {
    const speak = (text, ttsVoice) => {
        if (!window || !window.speechSynthesis) {
            console.warn("SpeechSynthesis not supported by browser");
            return;
        }

        const utter = new SpeechSynthesisUtterance(text);
        // map friendly voice names to actual voice.name or voice.lang if you want
        // try to find a voice that matches ttsVoice (e.g., "en-US-AriaNeural")
        const voices = window.speechSynthesis.getVoices();
        // best-effort exact match, then partial match by lang
        let selected =
            voices.find((v) => v.name === ttsVoice) ||
            voices.find((v) => v.name?.toLowerCase().includes(ttsVoice?.toLowerCase())) ||
            voices.find((v) => v.lang?.startsWith("en")); // fallback
        if (selected) {
            utter.voice = selected;
        } else {
            // fallback: set lang
            utter.lang = "en-US";
        }
        // optional properties
        utter.rate = 1;
        utter.pitch = 1;
        utter.volume = 1;
        window.speechSynthesis.cancel(); // stop previous speech
        window.speechSynthesis.speak(utter);
    };

    return { speak };
}
