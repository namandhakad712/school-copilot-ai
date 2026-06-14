"use client";

import { useCallback } from "react";
import { AppProvider, useAppContext } from "@/lib/context";
import { base64ToBlob } from "@/lib/utils";
import { Header } from "./components/header";
import { ConceptPanel } from "./components/concept-panel";
import { VisualPanel } from "./components/visual-panel";
import { TranscriptLog } from "./components/transcript-log";
import { AudioCaptureBar } from "./components/audio-capture-bar";
import { AudioPlayback } from "./components/audio-playback";

function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="mt-4 rounded-xl bg-red-500/10 border border-red-400/30 backdrop-blur-md p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200 shrink-0">
      <p className="text-red-400 text-sm">{message}</p>
      <button
        onClick={onDismiss}
        className="text-red-400/60 hover:text-red-400 text-lg leading-none ml-4 shrink-0"
        aria-label="Dismiss"
      >
        &times;
      </button>
    </div>
  );
}

function Dashboard() {
  const {
    status, response, transcript, audioUrl, errorMessage,
    quizResult,
    setStatus, setResponse, setTranscript, setAudioUrl, setErrorMessage,
    addQuizAnswer, addToHistory,
  } = useAppContext();

  const handleAudioCapture = useCallback(
    async (audioBlob: Blob, _interimTranscript: string) => {
      setStatus("processing");
      setErrorMessage(null);

      try {
        const formData = new FormData();
        formData.append("audio", audioBlob, "recording.webm");

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        const res = await fetch("/api/assistant", {
          method: "POST",
          body: formData,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        const data: Record<string, unknown> = await res.json();

        if (!res.ok || data.error) {
          throw new Error((data.error as string) || `Server error (${res.status})`);
        }

        setResponse(data as never);
        setStatus("speaking");

        if (data.transcript) {
          setTranscript(data.transcript as string);
          addToHistory(data.transcript as string);
        }

        const base64 = data.audio_base64 as string | undefined;
        if (base64) {
          const blob = base64ToBlob(base64, "audio/mpeg");
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
          const audio = new Audio(url);
          audio.onended = () => setStatus("idle");
          audio.play().catch(() => setStatus("idle"));
        } else {
          setTimeout(() => setStatus("idle"), 2000);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setErrorMessage("Request timed out. Please try again.");
        } else {
          const msg = err instanceof Error ? err.message : "Something went wrong";
          setErrorMessage(msg);
        }
        setStatus("error");
        setTimeout(() => setStatus("idle"), 4000);
      }
    },
    [setStatus, setResponse, setTranscript, setAudioUrl, setErrorMessage, addToHistory]
  );

  return (
    <div className="min-h-screen bg-midnight p-4 sm:p-6 flex flex-col gap-0">
      <Header status={status} response={response} />
      {errorMessage && (
        <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage(null)} />
      )}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 min-h-0">
        <ConceptPanel response={response} />
        <VisualPanel response={response} onQuizAnswer={addQuizAnswer} />
      </main>
      <TranscriptLog text={transcript} />
      <AudioCaptureBar onCapture={handleAudioCapture} status={status} onStatusChange={setStatus} />
      {audioUrl && <AudioPlayback url={audioUrl} />}
      {quizResult.total > 0 && status === "idle" && (
        <div className="mt-2 text-center shrink-0">
          <span className="text-white/30 text-xs">
            Quiz score: {quizResult.correct}/{quizResult.total} (
            {Math.round((quizResult.correct / quizResult.total) * 100)}%)
          </span>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
