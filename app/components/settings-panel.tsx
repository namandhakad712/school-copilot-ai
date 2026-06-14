"use client";

import { useAppContext } from "@/lib/context";

const CLASSES = ["", "6", "7", "8", "9", "10"];
const SUBJECTS = [
  { id: "auto" as const, label: "Auto-detect" },
  { id: "Science" as const, label: "Science" },
  { id: "Mathematics" as const, label: "Mathematics" },
];

interface VoiceOption {
  id: string;
  label: string;
  lang: string;
  desc: string;
}

const VOICES: VoiceOption[] = [
  { id: "en_paul_neutral", label: "Paul — Neutral", lang: "US English", desc: "Clear, relaxed US male voice" },
  { id: "en_paul_confident", label: "Paul — Confident", lang: "US English", desc: "Bold, punchy US male" },
  { id: "en_paul_cheerful", label: "Paul — Cheerful", lang: "US English", desc: "Upbeat, friendly US male" },
  { id: "en_paul_happy", label: "Paul — Happy", lang: "US English", desc: "Sunny, warm US male" },
  { id: "en_paul_excited", label: "Paul — Excited", lang: "US English", desc: "Bouncy, spirited US male" },
  { id: "gb_oliver_neutral", label: "Oliver — Neutral", lang: "UK English", desc: "Calm, even British male" },
  { id: "gb_oliver_confident", label: "Oliver — Confident", lang: "UK English", desc: "Firm, decisive British male" },
  { id: "gb_oliver_cheerful", label: "Oliver — Cheerful", lang: "UK English", desc: "Bright, lively British male" },
  { id: "gb_jane_neutral", label: "Jane — Neutral", lang: "UK English", desc: "Clear, measured British female" },
  { id: "gb_jane_confident", label: "Jane — Confident", lang: "UK English", desc: "Assured, poised British female" },
  { id: "gb_jane_curious", label: "Jane — Curious", lang: "UK English", desc: "Inquisitive, warm British female" },
  { id: "fr_marie_neutral", label: "Marie — Neutral", lang: "French", desc: "Composed, steady French female" },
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

        {/* Class Level */}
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

        {/* Subject Focus */}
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

        {/* TTS Voice */}
        <section className="mb-6">
          <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3 block">
            Voice
          </label>
          <div className="rounded-xl bg-glass border border-glass-border p-3">
            <select
              value={settings.voiceId}
              onChange={(e) => updateSettings({ voiceId: e.target.value })}
              className="w-full rounded-xl bg-midnight border border-glass-border px-4 py-2.5 text-white/70 text-sm outline-none focus:border-emerald/50 transition-colors appearance-none cursor-pointer"
            >
              <option value="" disabled>Select a voice...</option>
              {VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            {settings.voiceId && (
              <p className="mt-2 text-white/30 text-xs">
                {VOICES.find((v) => v.id === settings.voiceId)?.desc ?? "Custom voice"}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
