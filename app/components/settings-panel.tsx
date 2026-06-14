"use client";

import { useAppContext } from "@/lib/context";
import type { TtsVoiceId } from "@/lib/types";

const VOICES: { id: TtsVoiceId; label: string; lang: string }[] = [
  { id: "hi_female", label: "Hindi Female", lang: "हिन्दी" },
  { id: "hi_male", label: "Hindi Male", lang: "हिन्दी" },
  { id: "casual_female", label: "Casual Female", lang: "English" },
  { id: "casual_male", label: "Casual Male", lang: "English" },
  { id: "cheerful_female", label: "Cheerful Female", lang: "English" },
  { id: "neutral_female", label: "Neutral Female", lang: "English" },
  { id: "neutral_male", label: "Neutral Male", lang: "English" },
];

const CLASSES = ["", "6", "7", "8", "9", "10"];
const SUBJECTS = [
  { id: "auto" as const, label: "Auto-detect" },
  { id: "Science" as const, label: "Science" },
  { id: "Mathematics" as const, label: "Mathematics" },
];

export function SettingsPanel() {
  const { settings, updateSettings, setSettingsOpen } = useAppContext();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={() => setSettingsOpen(false)} />
      <div className="relative w-full max-w-sm bg-midnight border-l border-glass-border backdrop-blur-xl p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white/90">Settings</h2>
          <button
            onClick={() => setSettingsOpen(false)}
            className="text-white/40 hover:text-white/70 text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <section className="mb-6">
          <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3 block">
            TTS Voice
          </label>
          <div className="grid grid-cols-1 gap-2">
            {VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => updateSettings({ voiceId: v.id })}
                className={`text-left px-4 py-3 rounded-xl border transition-all ${
                  settings.voiceId === v.id
                    ? "border-emerald bg-emerald/10 text-white"
                    : "border-glass-border bg-glass hover:bg-glass-hover text-white/60"
                }`}
              >
                <span className="font-medium">{v.label}</span>
                <span className="text-xs ml-2 opacity-50">{v.lang}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3 block">
            Class Level
          </label>
          <div className="flex gap-2">
            {CLASSES.map((c) => (
              <button
                key={c || "auto"}
                onClick={() => updateSettings({ classLevel: c })}
                className={`flex-1 py-3 rounded-xl border text-center font-semibold transition-all ${
                  settings.classLevel === c
                    ? "border-emerald bg-emerald/10 text-emerald"
                    : "border-glass-border bg-glass hover:bg-glass-hover text-white/50"
                }`}
              >
                {c || "Any"}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3 block">
            Subject Focus
          </label>
          <div className="flex gap-2">
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                onClick={() => updateSettings({ subject: s.id })}
                className={`flex-1 py-3 rounded-xl border text-center font-semibold transition-all ${
                  settings.subject === s.id
                    ? "border-emerald bg-emerald/10 text-emerald"
                    : "border-glass-border bg-glass hover:bg-glass-hover text-white/50"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
