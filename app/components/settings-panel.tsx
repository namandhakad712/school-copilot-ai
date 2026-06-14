"use client";

import { useAppContext } from "@/lib/context";
import { useRef, useState, useCallback } from "react";

const CLASSES = ["", "6", "7", "8", "9", "10"];
const SUBJECTS = [
  { id: "auto" as const, label: "Auto-detect" },
  { id: "Science" as const, label: "Science" },
  { id: "Mathematics" as const, label: "Mathematics" },
];

type RecorderState = "idle" | "recording" | "uploading" | "done" | "error";

export function SettingsPanel() {
  const { settings, updateSettings, setSettingsOpen } = useAppContext();
  const [recorderState, setRecorderState] = useState<RecorderState>("idle");
  const [recorderError, setRecorderError] = useState("");
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    setRecorderError("");
    chunks.current = [];

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setRecorderError("Microphone access denied. Check browser permissions.");
      setRecorderState("error");
      return;
    }

    const recorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4",
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.current.push(e.data);
    };

    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());

      const blob = new Blob(chunks.current, { type: recorder.mimeType });
      setRecorderState("uploading");

      try {
        const formData = new FormData();
        formData.append("audio", blob, `voice-sample.${recorder.mimeType === "audio/webm" ? "webm" : "mp4"}`);
        formData.append("name", "Classroom Voice");

        const res = await fetch("/api/voices", { method: "POST", body: formData });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Voice creation failed");
        }

        const data = await res.json();
        updateSettings({ voiceId: data.voiceId });
        setRecorderState("done");
      } catch (err) {
        setRecorderError(err instanceof Error ? err.message : "Upload failed");
        setRecorderState("error");
      }
    };

    recorder.onerror = () => {
      stream.getTracks().forEach((t) => t.stop());
      setRecorderError("Recording failed — try again.");
      setRecorderState("error");
    };

    mediaRecorder.current = recorder;
    recorder.start();
    setRecorderState("recording");

    // auto-stop after 5 seconds
    setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, 5000);
  }, [updateSettings]);

  const stopRecording = useCallback(() => {
    if (mediaRecorder.current?.state === "recording") {
      mediaRecorder.current.stop();
    }
  }, []);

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

        {/* Voice Setup */}
        <section className="mb-6">
          <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3 block">
            TTS Voice <span className="text-red-400">*required for audio</span>
          </label>
          <div className="rounded-xl bg-glass border border-glass-border p-4 space-y-3">
            <p className="text-white/40 text-sm leading-relaxed">
              Record a 3&ndash;5 second Hindi voice sample. Mistral will clone
              this voice for all spoken responses.
            </p>

            {/* Record Button / Status */}
            {recorderState === "idle" && (
              <button
                onClick={startRecording}
                className="w-full py-2.5 rounded-xl border border-emerald bg-emerald/10 text-emerald font-semibold text-sm hover:bg-emerald/20 transition-colors"
              >
                🎤 Record Voice Sample
              </button>
            )}

            {recorderState === "recording" && (
              <div className="flex items-center gap-3">
                <button
                  onClick={stopRecording}
                  className="flex-1 py-2.5 rounded-xl border border-red-400 bg-red-400/10 text-red-400 font-semibold text-sm hover:bg-red-400/20 transition-colors"
                >
                  ⏹ Stop Recording
                </button>
                <span className="text-white/40 text-xs animate-pulse">Recording...</span>
              </div>
            )}

            {recorderState === "uploading" && (
              <div className="text-white/40 text-sm text-center py-2">
                <span className="animate-pulse">Creating voice...</span>
              </div>
            )}

            {recorderState === "done" && (
              <div className="text-emerald text-sm text-center py-2">
                ✓ Voice created and applied!
              </div>
            )}

            {recorderState === "error" && (
              <div className="space-y-2">
                <p className="text-red-400 text-xs">{recorderError}</p>
                <button
                  onClick={() => setRecorderState("idle")}
                  className="w-full py-2 rounded-xl border border-glass-border bg-glass text-white/50 text-sm hover:bg-glass-hover transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Voice ID (pre-filled after recording) */}
            <input
              type="text"
              value={settings.voiceId}
              onChange={(e) => updateSettings({ voiceId: e.target.value })}
              placeholder={recorderState === "done" ? "voice created ✔" : "voice-id (or record above)"}
              className="w-full rounded-xl bg-midnight border border-glass-border px-4 py-2.5 text-white/70 text-sm placeholder:text-white/20 outline-none focus:border-emerald/50 transition-colors"
            />

            {!settings.voiceId && (
              <p className="text-yellow-400/60 text-xs">
                ⚠ No voice configured — responses will be text-only without audio playback.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
