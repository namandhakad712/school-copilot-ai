"use client";

export function TranscriptLog({ text }: { text: string }) {
  return (
    <div className="mt-4 rounded-xl bg-glass border border-glass-border backdrop-blur-md p-4 shrink-0">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-white/40 text-xs font-medium uppercase tracking-wider">
          Transcript
        </span>
        {text && (
          <span className="text-white/20 text-xs">
            · {text.split(" ").length} words
          </span>
        )}
      </div>
      <p className="text-white/60 text-base italic leading-relaxed">
        {text
          ? `"${text}"`
          : "Your speech will appear here after recording..."}
      </p>
    </div>
  );
}
