"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from "react";
import type { AssistantResponse, ConnectionStatus, QuizResult, AppSettings } from "./types";

interface AppState {
  status: ConnectionStatus;
  response: AssistantResponse | null;
  transcript: string;
  audioUrl: string | null;
  errorMessage: string | null;
  quizResult: QuizResult;
  inputHistory: string[];
  settings: AppSettings;
  settingsOpen: boolean;
  audioLevel: number;
}

interface AppContextValue extends AppState {
  setStatus: (s: ConnectionStatus) => void;
  setResponse: (r: AssistantResponse | null) => void;
  setTranscript: (t: string) => void;
  setAudioUrl: (u: string | null) => void;
  setErrorMessage: (m: string | null) => void;
  addQuizAnswer: (wasCorrect: boolean) => void;
  resetQuiz: () => void;
  addToHistory: (input: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setSettingsOpen: (open: boolean) => void;
  setAudioLevel: (level: number) => void;
  reset: () => void;
  newSession: () => void;
}

const defaultSettings: AppSettings = {
  voiceId: "en_paul_neutral",
  classLevel: "",
  subject: "auto",
};

function loadSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem("copilot_settings");
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch { }
  return defaultSettings;
}

const initialState: AppState = {
  status: "idle",
  response: null,
  transcript: "",
  audioUrl: null,
  errorMessage: null,
  quizResult: { total: 0, correct: 0 },
  inputHistory: [],
  settings: defaultSettings,
  settingsOpen: false,
  audioLevel: 0,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ConnectionStatus>(initialState.status);
  const [response, setResponse] = useState<AssistantResponse | null>(initialState.response);
  const [transcript, setTranscript] = useState(initialState.transcript);
  const [audioUrl, setAudioUrl] = useState<string | null>(initialState.audioUrl);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialState.errorMessage);
  const [quizResult, setQuizResult] = useState<QuizResult>(initialState.quizResult);
  const [inputHistory, setInputHistory] = useState<string[]>(initialState.inputHistory);
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  useEffect(() => {
    try { localStorage.setItem("copilot_settings", JSON.stringify(settings)); } catch { }
  }, [settings]);

  const addQuizAnswer = useCallback((wasCorrect: boolean) => {
    setQuizResult((prev) => ({
      total: prev.total + 1,
      correct: prev.correct + (wasCorrect ? 1 : 0),
    }));
  }, []);

  const resetQuiz = useCallback(() => {
    setQuizResult(initialState.quizResult);
  }, []);

  const addToHistory = useCallback((input: string) => {
    setInputHistory((prev) => [input, ...prev].slice(0, 20));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => {
    setStatus(initialState.status);
    setResponse(initialState.response);
    setTranscript(initialState.transcript);
    setAudioUrl(initialState.audioUrl);
    setErrorMessage(initialState.errorMessage);
  }, []);

  const newSession = useCallback(() => {
    reset();
    resetQuiz();
    setInputHistory([]);
    const prevUrl = audioUrl;
    if (prevUrl) URL.revokeObjectURL(prevUrl);
  }, [reset, resetQuiz, audioUrl]);

  const value = useMemo<AppContextValue>(
    () => ({
      status,
      response,
      transcript,
      audioUrl,
      errorMessage,
      quizResult,
      inputHistory,
      settings,
      settingsOpen,
      audioLevel,
      setStatus,
      setResponse,
      setTranscript,
      setAudioUrl,
      setErrorMessage,
      addQuizAnswer,
      resetQuiz,
      addToHistory,
      updateSettings,
      setSettingsOpen,
      setAudioLevel,
      reset,
      newSession,
    }),
    [
      status,
      response,
      transcript,
      audioUrl,
      errorMessage,
      quizResult,
      inputHistory,
      settings,
      settingsOpen,
      audioLevel,
      setStatus,
      setResponse,
      setTranscript,
      setAudioUrl,
      setErrorMessage,
      addQuizAnswer,
      resetQuiz,
      addToHistory,
      updateSettings,
      setSettingsOpen,
      setAudioLevel,
      reset,
    ],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
