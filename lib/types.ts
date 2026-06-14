export type AssistantMode = "SIMPLIFY" | "QUIZ";

export interface ScreenData {
  title: string;
  points: string[];
  visual_cue: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
}

export interface QuizData {
  topic: string;
  questions: QuizQuestion[];
}

export interface AssistantResponse {
  mode: AssistantMode;
  audio_speech: string;
  screen_data: ScreenData | null;
  quiz_data: QuizData | null;
}

export type ConnectionStatus =
  | "idle"
  | "listening"
  | "processing"
  | "speaking"
  | "error";

export interface AppError {
  message: string;
  code?: string;
}

export interface QuizResult {
  total: number;
  correct: number;
}

export interface CurriculumChunk {
  id: string;
  subject: string;
  class_range: string;
  chapter: string;
  topic: string;
  keywords: string[];
  content: string;
}

export interface CurriculumMatch {
  chunk: CurriculumChunk;
  score: number;
}

export interface PipelineLog {
  step: string;
  durationMs: number;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
}

export type TtsVoiceId =
  | "hi_female"
  | "hi_male"
  | "casual_female"
  | "casual_male"
  | "cheerful_female"
  | "neutral_female"
  | "neutral_male";

export interface AppSettings {
  voiceId: TtsVoiceId;
  classLevel: string;
  subject: "auto" | "Science" | "Mathematics";
}
