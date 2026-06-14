"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ConnectionStatus } from "@/lib/types";
import ClickSpark from "@/app/reactbits/click-spark";
import BorderGlow from "@/app/reactbits/border-glow";
import { OnScreenKeyboard } from "./on-screen-keyboard";

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResult[];
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: unknown) => void) | null;
  start: () => void;
  stop: () => void;
}

export function AudioCaptureBar({
  onCapture,
  onImageSelect,
  selectedImage,
  status,
  onStatusChange,
  onTextSubmit,
  onAudioLevel,
}: {
  onCapture: (blob: Blob, transcript: string) => void;
  onImageSelect?: (blob: Blob | null) => void;
  selectedImage?: Blob | null;
  status: ConnectionStatus;
  onStatusChange?: (s: ConnectionStatus) => void;
  onTextSubmit?: (text: string) => void;
  onAudioLevel?: (level: number) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [latestWords, setLatestWords] = useState("");
  const [textInput, setTextInput] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef("");
  const latestWordsRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onImageSelect?.(file);
      e.target.value = "";
    },
    [onImageSelect],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopLevelMeter = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevel(0);
  }, []);

  const startLevelMeter = useCallback((stream: MediaStream) => {
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    analyserRef.current = analyser;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((s, v) => s + v, 0) / data.length;
      const level = Math.min(avg / 128, 1);
      setAudioLevel(level);
      onAudioLevel?.(level);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      try { recognitionRef.current.stop(); } catch { }
      recognitionRef.current = null;
    }
  }, []);

  const cleanup = useCallback(() => {
    clearTimer();
    stopRecognition();
    stopLevelMeter();
    setRecordingTime(0);
    setAudioLevel(0);
    setLiveTranscript("");
    setLatestWords("");
    finalTranscriptRef.current = "";
    latestWordsRef.current = "";
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, [clearTimer, stopRecognition, stopLevelMeter]);

  const startRecording = useCallback(async () => {
    setMicError(false);
    setLiveTranscript("");
    setLatestWords("");
    finalTranscriptRef.current = "";
    latestWordsRef.current = "";
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });
      streamRef.current = stream;
      startLevelMeter(stream);

      const W = window as unknown as { SpeechRecognition?: new () => SpeechRecognition; webkitSpeechRecognition?: new () => SpeechRecognition };
      const SR = W.SpeechRecognition || W.webkitSpeechRecognition;
      if (SR) {
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "hi-IN";
        rec.onresult = (event: SpeechRecognitionEvent) => {
          let runningFinal = finalTranscriptRef.current;
          let latest = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const r = event.results[i];
            if (r.isFinal) {
              runningFinal += r[0].transcript + " ";
            } else {
              latest = r[0].transcript;
            }
          }
          finalTranscriptRef.current = runningFinal;
          latestWordsRef.current = latest;
          setLiveTranscript(runningFinal);
          setLatestWords(latest);
        };
        rec.onerror = () => { };
        rec.start();
        recognitionRef.current = rec;
      }

      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType: mime });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const full = (finalTranscriptRef.current + latestWordsRef.current).trim() || "Processing speech...";
        const blob = new Blob(chunksRef.current, { type: mime });
        cleanup();
        onCapture(blob, full);
      };

      recorder.start();
      setRecording(true);
      onStatusChange?.("listening");

      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch {
      setMicError(true);
      setRecording(false);
      cleanup();
    }
  }, [onCapture, onStatusChange, cleanup, startLevelMeter]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
    clearTimer();
  }, [clearTimer]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const disabled = status === "processing" || status === "speaking";

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (recording) stopRecording();
        else if (!disabled) startRecording();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [recording, disabled, startRecording, stopRecording]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const handleTextSubmit = () => {
    const t = textInput.trim();
    if (!t) return;
    onTextSubmit?.(t);
    setTextInput("");
    setInputFocused(false);
  };

  const handleKeyboardKey = (char: string) => {
    setTextInput((prev) => prev + char);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleKeyboardEnter = () => {
    handleTextSubmit();
  };

  const handleKeyboardSpace = () => {
    setTextInput((prev) => prev + " ");
  };

  const handleKeyboardBackspace = () => {
    setTextInput((prev) => prev.slice(0, -1));
  };

  const micButton = (
    <button
      onClick={recording ? stopRecording : startRecording}
      disabled={disabled}
      aria-label={recording ? "Stop recording" : "Start recording"}
      className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 ${
        recording
          ? "bg-red-500 shadow-[0_0_32px_rgba(239,68,68,0.5)] animate-pulse cursor-pointer"
          : disabled
          ? "bg-white/10 cursor-not-allowed opacity-50"
          : "bg-white/10 hover:bg-white/20 border border-glass-border cursor-pointer hover:scale-105 active:scale-95"
      }`}
    >
      <svg
        className={`w-8 h-8 ${recording ? "text-white" : "text-white/60"}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
        />
      </svg>
    </button>
  );

  const selectedImageUrl = selectedImage ? URL.createObjectURL(selectedImage) : null;

  return (
    <div className="mt-3 shrink-0 flex flex-col items-center gap-3">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageSelect}
      />
      {selectedImageUrl && (
        <div className="relative">
          <img
            src={selectedImageUrl}
            alt="Uploaded"
            className="h-24 w-auto rounded-xl border border-glass-border object-cover"
          />
          <button
            onClick={() => onImageSelect?.(null)}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center hover:brightness-110 transition-all"
          >
            &times;
          </button>
        </div>
      )}

      <div className="flex items-center gap-6">
        {recording && (
          <span className="text-white/50 font-mono text-lg tabular-nums">
            {formatTime(recordingTime)}
          </span>
        )}

        {recording && (
          <div className="flex items-end gap-[3px] h-8">
            {Array.from({ length: 24 }).map((_, i) => {
              const barHeight = audioLevel * 32 * (0.3 + 0.7 * Math.sin(i * 0.8 + recordingTime * 5));
              return (
                <div
                  key={i}
                  className="w-[3px] rounded-full bg-emerald/60 transition-all duration-75"
                  style={{ height: `${Math.max(2, barHeight)}px` }}
                />
              );
            })}
          </div>
        )}

        {recording ? (
          <BorderGlow
            glowColor="0 82 50"
            glowIntensity={1.2}
            colors={["#ef4444", "#dc2626", "#b91c1c"]}
          >
            {micButton}
          </BorderGlow>
        ) : (
          <ClickSpark sparkColor="#00d4aa" sparkSize={10} sparkRadius={24} sparkCount={8}>
            {micButton}
          </ClickSpark>
        )}

        {!recording && !disabled && (
          <button
            onClick={() => imageInputRef.current?.click()}
            disabled={disabled}
            className="w-10 h-10 rounded-full bg-glass border border-glass-border hover:bg-glass-hover flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            aria-label="Upload image"
          >
            <svg className="w-5 h-5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
        )}

        {recording && (
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse [animation-delay:300ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse [animation-delay:600ms]" />
          </div>
        )}
      </div>

      {recording && (liveTranscript || latestWords) && (
        <div className="w-full max-w-xl mx-auto text-center px-4">
          <p className="text-base leading-relaxed">
            <span className="text-white/70">{liveTranscript}</span>
            {latestWords && (
              <span className="text-emerald font-semibold bg-emerald/10 px-1 rounded">
                {latestWords}
              </span>
            )}
            <span className="inline-block w-0.5 h-5 bg-emerald ml-0.5 animate-pulse align-middle" />
          </p>
        </div>
      )}

      {recording && !liveTranscript && !latestWords && (
        <div className="w-full max-w-xl mx-auto text-center">
          <p className="text-white/20 text-sm">Listening<span className="animate-pulse">...</span></p>
        </div>
      )}

      <div className="flex items-center gap-3 text-sm">
        <span className="text-white/30">{recording ? "Space to stop" : disabled ? "Processing..." : "Hold Space to record"}</span>
      </div>

      {/* Text input — always visible */}
      <div className="flex items-center gap-2 w-full max-w-xl">
        <input
          ref={inputRef}
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleTextSubmit(); }}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          placeholder="Type your question (e.g. Samjhao photosynthesis)..."
          className="flex-1 rounded-xl bg-glass border border-glass-border px-4 py-3 text-white/80 text-lg placeholder:text-white/20 outline-none focus:border-emerald/50 transition-colors"
        />
        <button
          onClick={handleTextSubmit}
          disabled={!textInput.trim() || recording}
          className="px-5 py-3 rounded-xl bg-emerald text-midnight font-bold text-lg hover:brightness-110 transition-all disabled:opacity-30"
        >
          Ask
        </button>
      </div>

      {/* On-screen keyboard */}
      <OnScreenKeyboard
        onKey={handleKeyboardKey}
        onBackspace={handleKeyboardBackspace}
        onEnter={handleKeyboardEnter}
        onSpace={handleKeyboardSpace}
        inputFocused={inputFocused}
      />

      {micError && (
        <p className="text-red-400 text-sm text-center">
          Microphone access denied. Type your question instead.
        </p>
      )}
    </div>
  );
}
