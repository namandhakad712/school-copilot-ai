"use client";

import { useAppContext } from "@/lib/context";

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

        {/* Voice Info */}
        <section className="mb-6">
          <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3 block">
            TTS Voice <span className="text-red-400">*required for audio</span>
          </label>
          <div className="rounded-xl bg-glass border border-glass-border p-4">
            <p className="text-white/40 text-sm leading-relaxed mb-3">
              Mistral TTS requires a registered voice. Create one via the{" "}
              <a
                href="https://docs.mistral.ai/studio-api/audio/text_to_speech/voices"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald underline underline-offset-2"
              >
                Voices API
              </a>{" "}
              (3&ndash;25s audio sample) and paste its ID below.
            </p>
            <input
              type="text"
              value={settings.voiceId}
              onChange={(e) => updateSettings({ voiceId: e.target.value })}
              placeholder="voice-id (paste from Mistral console)"
              className="w-full rounded-xl bg-midnight border border-glass-border px-4 py-2.5 text-white/70 text-sm placeholder:text-white/20 outline-none focus:border-emerald/50 transition-colors"
            />
            {!settings.voiceId && (
              <p className="mt-2 text-yellow-400/60 text-xs">
                ⚠ No voice configured — responses will be text-only without audio playback.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
