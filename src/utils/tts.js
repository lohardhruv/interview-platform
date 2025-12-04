// client/utils/tts.js
export function speakText(text, lang = "en-US", voiceName = null, rate = 1, pitch = 1) {
    if (!("speechSynthesis" in window)) {
        console.warn("Browser speechSynthesis not supported");
        return;
    }

    console.log("📢 Speaking text:", text);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;

    // pick voice by name if provided
    if (voiceName) {
        const voices = window.speechSynthesis.getVoices();
        const matched = voices.find(v => v.name === voiceName || v.lang === voiceName);
        if (matched) utterance.voice = matched;
    }
    window.speechSynthesis.cancel(); // stop existing speech
    window.speechSynthesis.speak(utterance);
}
