# Classroom Co-Pilot AI — Development Guide

## Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Type-check & production build
npm run start    # Start production server
npm run lint     # Run Next.js lint
```

## Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS 4
- **AI:** Mistral AI SDK 2.x
- **Schemas:** Zod 4

## AI Pipeline (`/api/assistant`)

1. **STT** → `voxtral-mini-transcribe-realtime-2602` — transcribes audio to Hinglish text
2. **LLM** → `ministral-3b-latest` — orchestrates response with Zod structured output
3. **TTS** → `voxtral-mini-tts-2603` — generates spoken Hinglish audio (base64 MP3)

## State Management

React Context (`lib/context.tsx`) drives all UI state: `status`, `response`, `transcript`, `audioUrl`.

## Architecture

- `lib/` — SDK client, types, Zod schemas, context, utils
- `app/api/assistant/route.ts` — serverless POST handler (form-data audio → JSON response)
- `app/components/` — extracted UI components (Header, ConceptPanel, VisualPanel, QuizPanel, etc.)
- `app/page.tsx` — single-page dashboard orchestrator
