"use client";

import { useCallback, useState, useRef, useEffect } from "react";
import { AppProvider, useAppContext } from "@/lib/context";
import { sendAssistantRequest, ApiError } from "@/lib/api-service";
import { base64ToBlob } from "@/lib/utils";
import { Header } from "./components/header";
import { ConceptPanel } from "./components/concept-panel";
import { VisualPanel } from "./components/visual-panel";
import { TranscriptLog } from "./components/transcript-log";
import { AudioCaptureBar } from "./components/audio-capture-bar";
import { AudioPlayback } from "./components/audio-playback";
import Aurora from "@/app/reactbits/aurora";
import { SettingsPanel } from "./components/settings-panel";

function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="mt-4 rounded-xl bg-red-500/10 border border-red-400/30 backdrop-blur-md p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200 shrink-0">
      <p className="text-red-400 text-lg">{message}</p>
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

function ProcessingSkeleton() {
  return (
    <div className="col-span-full flex items-center justify-center min-h-[200px]">
      <div className="text-center">
        <div className="inline-flex gap-2 mb-4">
          <span className="w-3 h-3 rounded-full bg-emerald animate-bounce [animation-delay:0ms]" />
          <span className="w-3 h-3 rounded-full bg-emerald animate-bounce [animation-delay:150ms]" />
          <span className="w-3 h-3 rounded-full bg-emerald animate-bounce [animation-delay:300ms]" />
        </div>
        <p className="text-white/50 text-xl">Thinking & generating response...</p>
        <div className="mt-4 flex items-center gap-2 justify-center">
          <div className="h-2 w-24 rounded-full bg-glass overflow-hidden">
            <div className="h-full w-1/3 bg-emerald/40 rounded-full" style={{ animation: "loading-bar 1.5s ease-in-out infinite" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

const TIMEOUT_MS = 30000;

function Dashboard() {
  const {
    status, response, transcript, audioUrl, errorMessage,
    quizResult, settings, settingsOpen, inputHistory,
    setStatus, setResponse, setTranscript, setAudioUrl, setErrorMessage,
    setSettingsOpen,
    resetQuiz, addQuizAnswer, addToHistory, newSession,
  } = useAppContext();

  const [pipelineTiming, setPipelineTiming] = useState<Record<string, number> | null>(null);
  const [selectedImage, setSelectedImage] = useState<Blob | null>(null);
  const previousAudioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const playAudio = useCallback((base64: string) => {
    if (previousAudioUrlRef.current) {
      URL.revokeObjectURL(previousAudioUrlRef.current);
    }
    const blob = base64ToBlob(base64, "audio/mpeg");
    const url = URL.createObjectURL(blob);
    previousAudioUrlRef.current = url;
    setAudioUrl(url);
    const audio = new Audio(url);
    audio.onended = () => setStatus("idle");
    audio.play().catch(() => setStatus("idle"));
  }, [setAudioUrl, setStatus]);

  const executeRequest = useCallback(async (input: { text?: string; audio?: Blob; image?: Blob }) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;
    const timeoutId = setTimeout(() => abortRef.current?.abort(), TIMEOUT_MS);

    setStatus("processing");
    setErrorMessage(null);
    setPipelineTiming(null);
    resetQuiz();

    try {
      const image = input.image ?? selectedImage ?? undefined;
      const data = await sendAssistantRequest(
        {
          ...input,
          image,
          voice: settings.voiceId,
          classLevel: settings.classLevel,
          history: inputHistory,
        },
        signal,
      );

      clearTimeout(timeoutId);
      setResponse(data);
      setStatus("speaking");
      setSelectedImage(null);

      if (data.timing_ms) setPipelineTiming(data.timing_ms);

      if (data.transcript) {
        setTranscript(data.transcript);
        addToHistory(data.transcript);
      }

      if (data.audio_base64) {
        playAudio(data.audio_base64);
      } else {
        setTimeout(() => setStatus("idle"), 2000);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMessage("Request timed out. Please try again.");
      } else if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        const msg = err instanceof Error ? err.message : "Something went wrong";
        setErrorMessage(msg);
      }
      setStatus("error");
      setTimeout(() => setStatus("idle"), 4000);
    }
  }, [settings, inputHistory, selectedImage, setStatus, setResponse, setTranscript, setErrorMessage, setPipelineTiming, resetQuiz, addToHistory, playAudio]);

  useEffect(() => {
    return () => {
      if (previousAudioUrlRef.current) {
        URL.revokeObjectURL(previousAudioUrlRef.current);
      }
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const sendText = useCallback(
    (text: string) => {
      addToHistory(text);
      setTranscript(text);
      executeRequest({ text });
    },
    [executeRequest, addToHistory, setTranscript],
  );

  const handleAudioCapture = useCallback(
    (audioBlob: Blob, _interimTranscript: string) => {
      executeRequest({ audio: audioBlob });
    },
    [executeRequest],
  );

  return (
    <>
      <div className="fixed inset-0 z-0">
        <Aurora
          colorStops={["#00d4aa", "#0a0e27", "#7c3aed"]}
          amplitude={1.0}
          blend={0.5}
          speed={0.8}
        />
      </div>
      <div className="fixed inset-0 z-[1] bg-midnight/60" />
      <div className="relative z-10 min-h-screen p-4 sm:p-6 flex flex-col gap-0">
        <div className="flex items-start justify-between shrink-0">
          <Header status={status} response={response} onNewSession={newSession} />
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-xl border border-glass-border bg-glass hover:bg-glass-hover transition-all ml-4 shrink-0"
            aria-label="Settings"
          >
            <svg className="w-6 h-6 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
        {errorMessage && (
          <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage(null)} />
        )}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 min-h-0">
          {status === "processing" && !response ? (
            <ProcessingSkeleton />
          ) : (
            <>
              <ConceptPanel response={response} />
              <VisualPanel response={response} onQuizAnswer={addQuizAnswer} />
            </>
          )}
        </main>
        {pipelineTiming && status === "idle" && (
          <div className="mt-1 text-center shrink-0">
            <span className="text-white/20 text-xs font-mono">
              STT {pipelineTiming.stt}ms · LLM {pipelineTiming.llm}ms · TTS {pipelineTiming.tts}ms
            </span>
          </div>
        )}
        <TranscriptLog text={transcript} />
        <AudioCaptureBar
          onCapture={handleAudioCapture}
          onImageSelect={setSelectedImage}
          selectedImage={selectedImage}
          status={status}
          onStatusChange={setStatus}
          onTextSubmit={sendText}
        />
        {audioUrl && <AudioPlayback url={audioUrl} />}
        {!audioUrl && !settings.voiceId && status === "idle" && response && (
          <div className="mt-2 text-center shrink-0">
            <span className="text-yellow-400/40 text-xs">
              Configure a voice in Settings for audio playback
            </span>
          </div>
        )}
        {quizResult.total > 0 && status === "idle" && (
          <div className="mt-2 text-center shrink-0">
            <span className="text-white/30 text-lg">
              Quiz score: {quizResult.correct}/{quizResult.total} (
              {Math.round((quizResult.correct / quizResult.total) * 100)}%)
            </span>
          </div>
        )}
      </div>
      {settingsOpen && <SettingsPanel />}
    </>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
