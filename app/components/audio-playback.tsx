"use client";

import { useRef, useState, useEffect } from "react";

export function AudioPlayback({ url }: { url: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnd = () => setPlaying(false);
    audio.addEventListener("ended", onEnd);
    return () => audio.removeEventListener("ended", onEnd);
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      audio.currentTime = 0;
      audio.play();
    }
    setPlaying(!playing);
  };

  return (
    <div className="mt-2 shrink-0 flex items-center justify-center gap-3">
      <button
        onClick={toggle}
        className="px-4 py-2 rounded-xl bg-glass border border-glass-border hover:bg-glass-hover text-white/60 text-sm transition-all"
      >
        {playing ? "⏸ Pause" : "▶ Replay"}
      </button>
      <audio ref={audioRef} autoPlay className="hidden">
        <source src={url} type="audio/mpeg" />
      </audio>
    </div>
  );
}
