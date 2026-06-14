"use client";

export function AudioPlayback({ url }: { url: string }) {
  return (
    <audio autoPlay className="hidden">
      <source src={url} type="audio/mpeg" />
    </audio>
  );
}
