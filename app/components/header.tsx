"use client";

import type { ConnectionStatus, AssistantResponse } from "@/lib/types";

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  idle: "Ready",
  listening: "Listening...",
  processing: "Processing...",
  speaking: "Speaking...",
  error: "Error",
};

const STATUS_COLORS: Record<ConnectionStatus, string> = {
  idle: "text-white/60",
  listening: "text-emerald",
  processing: "text-yellow-400",
  speaking: "text-emerald",
  error: "text-red-400",
};

export function Header({
  status,
  response,
}: {
  status: ConnectionStatus;
  response: AssistantResponse | null;
}) {
  const topic = response?.screen_data?.title ?? response?.quiz_data?.topic ?? null;

  return (
    <header className="flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-3 h-3 rounded-full bg-emerald shadow-[0_0_12px_#00d4aa] shrink-0" />
        <span className="text-white/80 text-lg font-semibold tracking-tight whitespace-nowrap">
          Classroom Co-Pilot
        </span>
        {topic && (
          <>
            <span className="text-white/20 text-lg shrink-0">|</span>
            <span className="text-white/50 text-lg font-medium truncate">
              {topic}
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {status === "listening" && (
          <span className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
            <span className="w-2 h-2 rounded-full bg-emerald animate-pulse [animation-delay:200ms]" />
            <span className="w-2 h-2 rounded-full bg-emerald animate-pulse [animation-delay:400ms]" />
          </span>
        )}
        <span className={`text-sm font-medium ${STATUS_COLORS[status]}`}>
          {STATUS_LABELS[status]}
        </span>
      </div>
    </header>
  );
}
