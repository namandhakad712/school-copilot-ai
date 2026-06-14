"use client";

import { useState } from "react";
import type { AssistantResponse } from "@/lib/types";
import { QuizPanel } from "./quiz-panel";

const VISUAL_CUE_EMOJIS: Record<string, string> = {
  photosynthesis: "🌱",
  leaf: "🍃",
  sunlight: "☀️",
  water: "💧",
  electricity: "⚡",
  circuit: "🔌",
  magnet: "🧲",
  cell: "🔬",
  atom: "⚛️",
  molecule: "🧪",
  chemical: "🧪",
  reaction: "⚗️",
  triangle: "📐",
  circle: "⭕",
  graph: "📊",
  equation: "➕",
  number: "🔢",
  fraction: "½",
  light: "💡",
  mirror: "🪞",
  lens: "🔍",
  sound: "🔊",
  wave: "🌊",
  force: "💪",
  motion: "🏃",
  gravity: "⬇️",
  heart: "❤️",
  brain: "🧠",
  plant: "🌿",
  animal: "🐾",
  food: "🍎",
  earth: "🌍",
  space: "🚀",
  clock: "⏰",
  default: "📚",
};

function getVisualEmoji(cue: string): string {
  const lower = cue.toLowerCase();
  const key = Object.keys(VISUAL_CUE_EMOJIS).find((k) => lower.includes(k));
  return key ? VISUAL_CUE_EMOJIS[key] : VISUAL_CUE_EMOJIS.default;
}

export function VisualPanel({
  response,
  onQuizAnswer,
}: {
  response: AssistantResponse | null;
  onQuizAnswer?: (wasCorrect: boolean) => void;
}) {
  if (!response) {
    return (
      <div className="rounded-2xl bg-glass border border-glass-border backdrop-blur-md p-8 flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <div className="text-6xl mb-4 opacity-40">🎙️</div>
          <p className="text-white/30 text-xl">Tap the mic and speak</p>
        </div>
      </div>
    );
  }

  if (response.mode === "QUIZ" && response.quiz_data) {
    return <QuizPanel quiz={response.quiz_data} onAnswer={onQuizAnswer} />;
  }

  return (
    <div className="rounded-2xl bg-glass border border-glass-border backdrop-blur-md p-8 flex items-center justify-center min-h-[300px]">
      <div className="text-center max-w-md">
        <div className="text-8xl mb-6 select-none">
          {response.screen_data
            ? getVisualEmoji(response.screen_data.visual_cue)
            : VISUAL_CUE_EMOJIS.default}
        </div>
        <p className="text-white/50 text-xl italic leading-relaxed">
          {response.screen_data?.visual_cue}
        </p>
      </div>
    </div>
  );
}
