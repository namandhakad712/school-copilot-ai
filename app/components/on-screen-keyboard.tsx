"use client";

import { useState, useCallback, useEffect } from "react";

interface Props {
  onKey: (char: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  onSpace: () => void;
  inputFocused: boolean;
}

const HINDI_CONSONANTS = [
  ["क", "ख", "ग", "घ", "ङ"],
  ["च", "छ", "ज", "झ", "ञ"],
  ["ट", "ठ", "ड", "ढ", "ण"],
  ["त", "थ", "द", "ध", "न"],
  ["प", "फ", "ब", "भ", "म"],
  ["य", "र", "ल", "व", "श"],
  ["ष", "स", "ह", "ड़", "ढ़"],
];

const HINDI_VOWELS = ["अ", "आ", "इ", "ई", "उ", "ऊ", "ए", "ऐ", "ओ", "औ"];

const HINDI_MODIFIERS = ["ा", "ि", "ी", "ु", "ू", "े", "ै", "ो", "ौ", "ं", "ः", "्"];

const EN_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

export function OnScreenKeyboard({ onKey, onBackspace, onEnter, onSpace, inputFocused }: Props) {
  const [mode, setMode] = useState<"en" | "hi">("en");
  const [shift, setShift] = useState(false);
  const [showingVowels, setShowingVowels] = useState(false);

  const handleKey = useCallback((char: string) => {
    onKey(char);
  }, [onKey]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Backspace") onBackspace();
      else if (e.key === "Enter") onEnter();
      else if (e.key === " ") onSpace();
      else if (e.key.length === 1) onKey(e.key);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey, onBackspace, onEnter, onSpace]);

  if (!inputFocused) return null;

  const kbdBtn = (label: string, action?: () => void, wide?: boolean, special?: string) => (
    <button
      key={label + (special || "")}
      onTouchStart={(e) => { e.preventDefault(); (action || (() => handleKey(label)))(); }}
      onMouseDown={(e) => { e.preventDefault(); (action || (() => handleKey(label)))(); }}
      className={`flex items-center justify-center rounded-lg text-white/90 font-medium transition-colors
        ${special === "action" ? "bg-white/10 hover:bg-white/20 text-white/70 text-xs" : "bg-white/8 hover:bg-white/18"}
        ${wide ? "flex-1" : "size-9 sm:size-10"}
        active:scale-95 select-none`}
      style={special === "action" ? undefined : { fontSize: mode === "hi" ? "16px" : "14px" }}
    >
      {label}
    </button>
  );

  return (
    <div className="w-full max-w-xl mx-auto select-none">
      {/* Mode toggle */}
      <div className="flex justify-center gap-1 mb-1">
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { setMode("en"); setShift(false); setShowingVowels(false); }}
          className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${mode === "en" ? "bg-emerald/20 text-emerald" : "bg-white/5 text-white/30"}`}
        >
          EN
        </button>
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { setMode("hi"); setShift(false); setShowingVowels(false); }}
          className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${mode === "hi" ? "bg-emerald/20 text-emerald" : "bg-white/5 text-white/30"}`}
        >
          HI
        </button>
      </div>

      <div className="flex flex-col gap-1">
        {mode === "en" ? (
          <>
            {EN_ROWS.map((row, ri) => (
              <div key={ri} className="flex justify-center gap-1">
                {ri === 2 && kbdBtn("⇧", () => setShift((s) => !s), false, "action")}
                {row.map((ch) => kbdBtn(shift ? ch.toUpperCase() : ch))}
                {ri === 2 && kbdBtn("⌫", onBackspace, false, "action")}
              </div>
            ))}
            <div className="flex justify-center gap-1">
              {kbdBtn("123", () => {}, false, "action")}
              {kbdBtn("Space", onSpace, true, "action")}
              {kbdBtn(".")}
              {kbdBtn("Enter", onEnter, false, "action")}
            </div>
          </>
        ) : showingVowels ? (
          <>
            <div className="flex justify-center gap-1 flex-wrap">
              {HINDI_VOWELS.map((ch) => kbdBtn(ch))}
            </div>
            <div className="flex justify-center gap-1 flex-wrap">
              {HINDI_MODIFIERS.map((ch) => kbdBtn(ch))}
            </div>
            <div className="flex justify-center gap-1">
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowingVowels(false)}
                className="px-3 py-1 rounded-md text-xs text-emerald bg-emerald/10"
              >
                Consonants
              </button>
              {kbdBtn("⌫", onBackspace, false, "action")}
              {kbdBtn("Space", onSpace, true, "action")}
              {kbdBtn("Enter", onEnter, false, "action")}
            </div>
          </>
        ) : (
          <>
            {HINDI_CONSONANTS.map((row, ri) => (
              <div key={ri} className="flex justify-center gap-1">
                {row.map((ch) => kbdBtn(ch))}
              </div>
            ))}
            <div className="flex justify-center gap-1">
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowingVowels(true)}
                className="px-3 py-1 rounded-md text-xs text-emerald bg-emerald/10"
              >
                Vowels
              </button>
              {kbdBtn("⌫", onBackspace, false, "action")}
              {kbdBtn("Space", onSpace, true, "action")}
              {kbdBtn("Enter", onEnter, false, "action")}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
