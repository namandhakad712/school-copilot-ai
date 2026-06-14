"use client";

import { useState, useRef, useEffect } from "react";
import type { AssistantResponse, ConnectionStatus } from "@/lib/types";
import { QuizPanel } from "./quiz-panel";
import SpotlightCard from "@/app/reactbits/spotlight-card";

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
  status,
  audioLevel,
}: {
  response: AssistantResponse | null;
  onQuizAnswer?: (wasCorrect: boolean) => void;
  status?: ConnectionStatus;
  audioLevel?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== "listening" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const bars = 48;
      const gap = 2;
      const barW = (w - gap * (bars - 1)) / bars;

      for (let i = 0; i < bars; i++) {
        const t = Date.now() / 1000;
        const phase = (i / bars) * Math.PI * 2;
        const baseHeight = (audioLevel ?? 0) * h * 0.8;
        const wave = Math.sin(t * 4 + phase) * 0.3 + 0.7;
        const barH = Math.max(2, baseHeight * wave * 0.9 + Math.random() * 4);
        const x = i * (barW + gap);
        const y = (h - barH) / 2;

        const grad = ctx.createLinearGradient(x, y, x, y + barH);
        const alpha = 0.3 + 0.7 * (barH / h);
        grad.addColorStop(0, `rgba(0, 212, 170, ${alpha})`);
        grad.addColorStop(1, `rgba(124, 58, 237, ${alpha * 0.6})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [status, audioLevel]);

  if (!response) {
    if (status === "listening") {
      return (
        <SpotlightCard className="p-8 flex items-center justify-center min-h-[300px]">
          <div className="text-center w-full">
            <canvas
              ref={canvasRef}
              className="w-full h-48 rounded-xl"
            />
            <p className="text-white/30 text-sm mt-4">Listening<span className="animate-pulse">...</span></p>
          </div>
        </SpotlightCard>
      );
    }
    return (
      <SpotlightCard className="p-8 flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <div className="text-6xl mb-4 opacity-40">🎙️</div>
          <p className="text-white/30 text-xl">Tap the mic and speak</p>
        </div>
      </SpotlightCard>
    );
  }

  if (response.mode === "QUIZ" && response.quiz_data) {
    return <QuizPanel quiz={response.quiz_data} onAnswer={onQuizAnswer} />;
  }

  return (
    <SpotlightCard className="p-8 flex items-center justify-center min-h-[300px]">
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
    </SpotlightCard>
  );
}
