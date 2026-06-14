"use client";

import type { AssistantResponse } from "@/lib/types";

export function ConceptPanel({ response }: { response: AssistantResponse | null }) {
  const isQuiz = response?.mode === "QUIZ";

  if (!response) {
    return (
      <div className="rounded-2xl bg-glass border border-glass-border backdrop-blur-md p-8 flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <div className="text-5xl mb-4 opacity-40">📖</div>
          <p className="text-white/30 text-xl">
            Tap the mic and say:
          </p>
          <p className="text-white/20 text-lg mt-2 italic">
            &ldquo;Samjhao photosynthesis&rdquo; or &ldquo;Quiz on sound&rdquo;
          </p>
        </div>
      </div>
    );
  }

  if (isQuiz) {
    return (
      <div className="rounded-2xl bg-glass border border-glass-border backdrop-blur-md p-8 flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <div className="text-5xl mb-4">📝</div>
          <p className="text-white/40 text-xl">
            Quiz mode active — answer on the right panel
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-glass border border-glass-border backdrop-blur-md p-8 overflow-y-auto max-h-[calc(100vh-320px)] no-scrollbar">
      <h2 className="text-4xl font-bold mb-6 leading-tight tracking-tight">
        {response.screen_data?.title}
      </h2>
      <ul className="space-y-4">
        {response.screen_data?.points.map((point, i) => (
          <li key={i} className="flex items-start gap-4 text-xl leading-relaxed">
            <span className="mt-2 w-2 h-2 rounded-full bg-emerald shrink-0 shadow-[0_0_8px_#00d4aa]" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
