// hooks/useWhisperRecognitionXenova.js
import { useRef, useEffect } from "react";

/**
 * useWhisperRecognitionXenova
 * - Records using MediaRecorder
 * - Converts recorded blob to WAV PCM16 ArrayBuffer
 * - Runs a Xenova transformers ASR pipeline (browser)
 *
 * Note: @xenova/transformers will download model assets automatically.
 */

export const useWhisperRecognitionXenova = (speechLanguage, _ttsVoice, speechText, setSpeechText, setListening) => {
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const pipelineRef = useRef(null);
  const loadingRef = useRef(false);
  const abortedRef = useRef(false);

  // Dynamically load the pipeline only when needed
  const ensurePipeline = async () => {
    if (pipelineRef.current || loadingRef.current) return pipelineRef.current;
    loadingRef.current = true;
    try {
      const { pipeline } = await import("@xenova/transformers");

      // Use a small whisper model for browser run; change if you want another.
      // "openai/whisper-small" is a decent balance. For faster load, try "openai/whisper-tiny" (if available).
      pipelineRef.current = await pipeline("automatic-speech-recognition", "openai/whisper-small", {
        // Optionally provide progress_callback: (p) => console.log("model load", p)
      });

      return pipelineRef.current;
    } catch (err) {
      console.error("Failed to load Xenova pipeline:", err);
      throw err;
    } finally {
      loadingRef.current = false;
    }
  };

  const startListening = async () => {
    try {
      abortedRef.current = false;
      setListening(true);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType =
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" :
          MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" :
            MediaRecorder.isTypeSupported("audio/ogg") ? "audio/ogg" :
              undefined;

      recorderRef.current = new MediaRecorder(stream, mimeType ? { mimeType, bitsPerSecond: 128000 } : undefined);

      recorderRef.current.ondataavailable = (e) => {
        if (e.data && e.data.size) chunksRef.current.push(e.data);
      };

      recorderRef.current.onerror = (e) => {
        console.error("MediaRecorder error:", e);
      };

      recorderRef.current.start();
    } catch (err) {
      console.error("Microphone start error:", err);
      setListening(false);
    }
  };

  // helper to convert Blob -> WAV PCM16 ArrayBuffer (16kHz mono)
  const blobToWavArrayBuffer = async (blob, targetSampleRate = 16000) => {
    const arrayBuffer = await blob.arrayBuffer();
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);

    // create OfflineAudioContext to resample and mix to mono
    const offlineCtx = new OfflineAudioContext(1, Math.ceil(decoded.duration * targetSampleRate), targetSampleRate);
    const bufferSource = offlineCtx.createBufferSource();

    // create a mono buffer and fill by averaging channels
    const monoBuffer = offlineCtx.createBuffer(1, Math.ceil(decoded.duration * targetSampleRate), targetSampleRate);
    const channelData = monoBuffer.getChannelData(0);

    // downmix + resample: naive approach by reading original channels and writing into new buffer
    const origChannels = decoded.numberOfChannels;
    const origData = [];
    for (let ch = 0; ch < origChannels; ch++) {
      origData.push(decoded.getChannelData(ch));
    }

    // fill channelData by simple linear interpolation/resampling
    const origLength = decoded.length;
    for (let i = 0; i < channelData.length; i++) {
      const t = i * (decoded.sampleRate / targetSampleRate);
      const idx = Math.floor(t);
      const idxNext = Math.min(idx + 1, origLength - 1);
      let sample = 0;
      for (let ch = 0; ch < origChannels; ch++) {
        const a = origData[ch][idx] || 0;
        const b = origData[ch][idxNext] || 0;
        const frac = t - idx;
        sample += a + (b - a) * frac;
      }
      channelData[i] = sample / origChannels;
    }

    // render via offline ctx
    const tmpSource = offlineCtx.createBufferSource();
    tmpSource.buffer = monoBuffer;
    tmpSource.connect(offlineCtx.destination);
    tmpSource.start();
    const rendered = await offlineCtx.startRendering();

    // convert to WAV PCM16 ArrayBuffer
    const numFrames = rendered.length;
    const buffer = new ArrayBuffer(44 + numFrames * 2);
    const view = new DataView(buffer);

    function writeString(view, offset, string) {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    }

    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + numFrames * 2, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetSampleRate, true);
    view.setUint32(28, targetSampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, numFrames * 2, true);

    const samples = rendered.getChannelData(0);
    let offset = 44;
    for (let i = 0; i < numFrames; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }

    return buffer;
  };

  const stopListening = async () => {
    try {
      setListening(false);
      if (!recorderRef.current) return;

      const rec = recorderRef.current;
      if (rec.state !== "inactive") rec.stop();
      rec.stream?.getTracks().forEach((t) => t.stop());

      // small delay to allow final dataavailable to fire
      await new Promise((r) => setTimeout(r, 120));

      const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type || "audio/webm" });
      chunksRef.current = [];

      // convert to WAV
      const wavBuffer = await blobToWavArrayBuffer(blob);

      // ensure pipeline loaded
      const pipeline = await ensurePipeline();

      if (!pipeline) {
        console.error("ASR pipeline not available");
        setSpeechText("");
        return;
      }

      // run transcription (xenova pipeline accepts ArrayBuffer)
      // options: you can pass { language: speechLanguage } if supported
      const result = await pipeline(wavBuffer, { chunk_length_s: 30, return_timestamps: false, language: speechLanguage || "en" });

      // result may be an object or string; handle common cases
      const text = result?.text ?? result?.transcription ?? (typeof result === "string" ? result : "");
      setSpeechText(text || "");
    } catch (err) {
      console.error("Transcription error:", err);
      setSpeechText("");
    } finally {
      recorderRef.current = null;
    }
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      abortedRef.current = true;
      try {
        if (recorderRef.current && recorderRef.current.state !== "inactive") {
          recorderRef.current.stop();
          recorderRef.current.stream?.getTracks().forEach((t) => t.stop());
        }
      } catch (e) { }
    };
  }, []);

  return {
    startListening,
    stopListening,
    updateSpeechConfig: () => { }, // keep API parity
  };
};

export default useWhisperRecognitionXenova;
