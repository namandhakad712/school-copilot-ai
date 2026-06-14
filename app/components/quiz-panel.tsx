"use client";

import { useState, useCallback } from "react";
import type { AssistantResponse } from "@/lib/types";
import SpotlightCard from "@/app/reactbits/spotlight-card";
import CountUp from "@/app/reactbits/count-up";

export function QuizPanel({
  quiz,
  onAnswer,
}: {
  quiz: NonNullable<AssistantResponse["quiz_data"]>;
  onAnswer?: (wasCorrect: boolean) => void;
}) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = quiz.questions[current];

  const handleSelect = useCallback(
    (i: number) => {
      if (revealed) return;
      setSelected(i);
      setRevealed(true);
      const correct = i === q.correct_index;
      if (correct) setScore((s) => s + 1);
      onAnswer?.(correct);
    },
    [revealed, q.correct_index, onAnswer]
  );

  const handleNext = useCallback(() => {
    if (current < quiz.questions.length - 1) {
      setSelected(null);
      setRevealed(false);
      setCurrent((c) => c + 1);
    } else {
      setFinished(true);
    }
  }, [current, quiz.questions.length]);

  if (finished) {
    const total = quiz.questions.length;
    const pct = Math.round((score / total) * 100);
    return (
      <SpotlightCard className="p-8 flex flex-col items-center justify-center min-h-[300px]">
        <div className="text-6xl mb-4">{pct >= 70 ? "🎉" : "💪"}</div>
        <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
        <p className="text-white/60 text-xl mb-6">
          Score:{" "}
          <CountUp to={score} from={0} duration={2} separator="" className="inline" />
          /{total} ({pct}%)
        </p>
        <p className="text-white/40 text-lg text-center max-w-sm">
          {pct >= 80
            ? "Excellent! Bahut achha! 🎯"
            : pct >= 50
            ? "Good job! Aur behtar kar sakte ho! 📈"
            : "Keep practicing! Practice se improvement hoti hai! 📚"}
        </p>
        <button
          onClick={() => {
            setCurrent(0);
            setSelected(null);
            setRevealed(false);
            setScore(0);
            setFinished(false);
          }}
          className="mt-8 px-8 py-4 rounded-xl bg-emerald text-midnight font-bold text-xl hover:brightness-110 transition-all"
        >
          Try Again
        </button>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard className="p-8 flex flex-col min-h-[300px]">
      <div className="flex items-center justify-between mb-6">
        <span className="text-emerald font-semibold text-lg flex items-center gap-3">
          Quiz: {quiz.topic}
          <span className="text-white/40 text-sm font-normal">
            {score > 0 && `(${score}/${current + (revealed && selected === q.correct_index ? 1 : 0)} correct)`}
          </span>
        </span>
        <span className="text-white/40 text-lg">
          {current + 1} / {quiz.questions.length}
        </span>
      </div>
      <h2 className="text-2xl font-bold mb-8 leading-snug">{q.question}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
        {q.options.map((opt, i) => {
          let btnClass =
            "rounded-xl bg-glass border border-glass-border hover:bg-glass-hover transition-all duration-200 p-5 text-lg font-semibold text-left flex items-center";
          if (revealed && i === q.correct_index) {
            btnClass =
              "rounded-xl border-2 border-emerald bg-emerald/10 p-5 text-lg font-semibold text-left flex items-center";
          } else if (revealed && i === selected && i !== q.correct_index) {
            btnClass =
              "rounded-xl border-2 border-red-400/60 bg-red-400/10 p-5 text-lg font-semibold text-left flex items-center";
          } else if (selected === i && !revealed) {
            btnClass =
              "rounded-xl border-2 border-white/30 bg-white/10 p-5 text-lg font-semibold text-left flex items-center";
          }

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={revealed}
              className={btnClass}
            >
              <span className="text-emerald mr-3 font-mono w-6 shrink-0">
                {String.fromCharCode(65 + i)}.
              </span>
              <span className="leading-snug">{opt}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex items-center justify-between min-h-[48px]">
        {revealed && (
          <span
            className={`text-lg font-semibold flex items-center gap-2 ${
              selected === q.correct_index
                ? "text-emerald"
                : "text-red-400"
            }`}
          >
            {selected === q.correct_index
              ? "✓ Sahi jawab! 🎉"
              : `✗ Sahi jawab: ${String.fromCharCode(65 + q.correct_index)}`}
          </span>
        )}
        {revealed && (
          <button
            onClick={handleNext}
            className="ml-auto px-6 py-3 rounded-xl bg-emerald text-midnight font-bold text-lg hover:brightness-110 transition-all"
          >
            {current < quiz.questions.length - 1 ? "Next →" : "See Results"}
          </button>
        )}
      </div>
    </SpotlightCard>
  );
}
