"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ConnectionStatus } from "@/lib/types";
import ClickSpark from "@/app/reactbits/click-spark";
import BorderGlow from "@/app/reactbits/border-glow";

export function AudioCaptureBar({
  onCapture,
  status,
  onStatusChange,
}: {
  onCapture: (blob: Blob, transcript: string) => void;
  status: ConnectionStatus;
  onStatusChange?: (s: ConnectionStatus) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cleanup = useCallback(() => {
    clearTimer();
    setRecordingTime(0);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, [clearTimer]);

  const startRecording = useCallback(async () => {
    setMicError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });
      streamRef.current = stream;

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
        const blob = new Blob(chunksRef.current, { type: mime });
        cleanup();
        onCapture(blob, "Processing speech...");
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
  }, [onCapture, onStatusChange, cleanup]);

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

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const disabled = status === "processing" || status === "speaking";

  const micButton = (
    <button
      onClick={recording ? stopRecording : startRecording}
      disabled={disabled}
      aria-label={recording ? "Stop recording" : "Start recording"}
      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 ${
        recording
          ? "bg-red-500 shadow-[0_0_24px_rgba(239,68,68,0.5)] animate-pulse cursor-pointer"
          : disabled
          ? "bg-white/10 cursor-not-allowed opacity-50"
          : "bg-white/10 hover:bg-white/20 border border-glass-border cursor-pointer hover:scale-105 active:scale-95"
      }`}
    >
      <svg
        className={`w-7 h-7 ${recording ? "text-white" : "text-white/60"}`}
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

  return (
    <div className="mt-3 shrink-0 flex flex-col items-center gap-2">
      <div className="flex items-center gap-6">
        {recording && (
          <span className="text-white/50 font-mono text-base tabular-nums">
            {formatTime(recordingTime)}
          </span>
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
        {recording && (
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse [animation-delay:300ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse [animation-delay:600ms]" />
          </div>
        )}
      </div>
      {micError && (
        <p className="text-red-400 text-sm text-center">
          Microphone access denied. Allow microphone permissions and try again.
        </p>
      )}
    </div>
  );
}
