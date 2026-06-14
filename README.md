# Classroom Co-Pilot AI

**Voice-Enabled AI Teaching Assistant** for Haryana government school smart classrooms.

A hands-free, voice-first co-pilot that lets teachers explain concepts and run quizzes using natural Hinglish speech. Built on a **unified Mistral AI stack** — one API, three models, zero cross-vendor latency.

---

## Features

- **Live Concept Simplification** — *"Ok assistant, photosynthesis samjhao"* → AI explains in Hinglish with visual cards on the smart board.
- **Voice-Triggered Quizzing** — *"Topic over, let's start a quick quiz!"* → AI generates and displays an interactive 3–4 question MCQ quiz.
- **Hinglish-First** — All speech I/O in fluid Hindi-English mix, optimized for secondary students.
- **Smart Board UI** — High-contrast frosted-glass dark mode with 48–64px headers, readable from the back of a classroom.

---

## Architecture

```
[Teacher Speaks]
        │
        ▼ (audio blob)
┌───────────────────────────────┐
│ voxtral-mini-transcribe-      │  STT → Hinglish text
│ realtime-2602                 │
└───────────────────────────────┘
        │
        ▼ (transcript)
┌───────────────────────────────┐
│ ministral-3b-latest           │  Orchestrator: Zod structured output
│ (chat.parse + response_format)│  → { mode, audio_speech, screen_data, quiz_data }
└───────────────────────────────┘
        │
   ┌────┴────────────────┐
   ▼ (TTS text)          ▼ (UI state JSON)
┌──────────────┐    ┌──────────────────┐
│ voxtral-mini- │    │ Next.js 15      │
│ tts-2603      │    │ React + Tailwind│
│ → base64 MP3  │    │ → Smart Board   │
└──────────────┘    └──────────────────┘
```

### Pipeline

1. **Browser** captures audio via `MediaRecorder` → sends as `FormData` to `/api/assistant`
2. **API route** runs 3 Mistral calls sequentially:
   - `voxtral-mini-transcribe-realtime-2602` — speech-to-text
   - `ministral-3b-latest` with `chat.parse` — structured JSON output (Zod schema)
   - `voxtral-mini-tts-2603` — text-to-speech (base64 MP3)
3. **Frontend** receives response → renders Concept/Quiz panel + plays audio

### Why Mistral (Single-Vendor Stack)

- One API key, one SDK, one authentication flow
- No network hops between STT / LLM / TTS vendors
- `chat.parse` enforces Zod schema server-side — no prompt-injected JSON parsing
- Voxtral TTS: ~90ms processing latency, native Hindi + Hinglish support

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS 4 |
| AI SDK | `@mistralai/mistralai` ^2.2.5 |
| Schemas | Zod 4 |
| State | React Context API |
| Audio | Web Audio API / MediaRecorder |

## Getting Started

```bash
# 1. Clone
git clone https://github.com/your-org/school-copilot-ai
cd school-copilot-ai

# 2. Install
npm install

# 3. Set your Mistral API key
cp .env.example .env.local
# Edit .env.local → MISTRAL_API_KEY=your_key

# 4. Run
npm run dev
# → http://localhost:3000
```

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type-check + production build |
| `npm run start` | Start production server |
| `npm run lint` | Run Next.js lint |

---

## Prompt Architecture (30% Evaluation Score)

The system prompt is designed for **zero-shot structured output**. Instead of free-form chat, the LLM outputs a strict JSON schema that maps directly to React component state.

```json
{
  "mode": "SIMPLIFY" | "QUIZ",
  "audio_speech": "2-3 Hinglish sentences for TTS playback",
  "screen_data": { "title", "points": [...], "visual_cue": "..." },
  "quiz_data": { "topic", "questions": [{ "question", "options": [...], "correct_index" }] } | null
}
```

Key design choices:
- **No conversation history** — every request is stateless (faster, cheaper)
- **Schema-enforced** via Zod + `chat.parse` — the SDK rejects malformed responses
- **Temperature 0.3** — keeps output deterministic for classroom consistency
- **Dual output** — `audio_speech` drives TTS, `screen_data`/`quiz_data` drives UI

---

## Deployment

```bash
npm run build
# Deploy the `.next/` folder to Vercel, Cloudflare Pages, or any Node host
```

Set `MISTRAL_API_KEY` as an environment variable on your host.

---

## Project Structure

```
├── app/
│   ├── api/assistant/route.ts   # POST handler (STT → LLM → TTS)
│   ├── components/
│   │   ├── header.tsx
│   │   ├── concept-panel.tsx
│   │   ├── visual-panel.tsx
│   │   ├── quiz-panel.tsx
│   │   ├── transcript-log.tsx
│   │   ├── audio-capture-bar.tsx
│   │   └── audio-playback.tsx
│   ├── globals.css              # Tailwind + custom theme tokens
│   ├── layout.tsx
│   └── page.tsx                 # Dashboard orchestrator
├── lib/
│   ├── context.tsx              # App-wide state provider
│   ├── mistral.ts               # SDK client singleton
│   ├── schemas.ts               # Zod schemas for structured output
│   ├── types.ts                 # TypeScript definitions
│   └── utils.ts                 # base64ToBlob helper
├── .env.example
├── AGENTS.md
└── package.json
```

---

## License

MIT
