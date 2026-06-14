# Classroom Co-Pilot AI — Development Guide

## Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Type-check & production build
npm run start    # Start production server
npm run lint     # Run Next.js lint
npm run typecheck # Run TypeScript type checking
```

## Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS 4
- **AI:** Mistral AI SDK 2.x
- **Schemas:** Zod 4
- **Animations:** motion (Framer Motion), OGL (WebGL)

## AI Pipeline (`/api/assistant`)

1. **STT** → `voxtral-mini-latest` — transcribes audio to Hinglish text
2. **Vision** (optional) → `mistral-large-2512` — if teacher uploads a textbook image, it's sent as base64 via `image_url` content blocks
3. **LLM** → `mistral-large-2512` — orchestrates response with Zod structured output (`chat.parse`)
4. **TTS** → `voxtral-mini-tts-2603` — generates spoken Hinglish audio (base64 MP3)

## State Management

React Context (`lib/context.tsx`) drives all UI state: `status`, `response`, `transcript`, `audioUrl`, `pipelineTiming`.

## Architecture

- `lib/` — SDK client, types, Zod schemas, context, utils, RAG, API service, env validation
- `app/api/assistant/route.ts` — serverless POST handler (form-data audio → JSON response)
- `app/api/health/route.ts` — health check endpoint
- `app/components/` — extracted UI components (Header, ConceptPanel, VisualPanel, QuizPanel, etc.)
- `app/reactbits/` — reusable animated UI primitives
- `app/page.tsx` — single-page dashboard orchestrator

## Key Patterns

- **Singleton Mistral client** — `lib/mistral.ts` creates one client per process
- **Rate limiting** — simple in-memory IP-based limiter (10 req/min)
- **TTS pre-processing** — `route.ts::prepareTtsText` strips markdown & converts numbers to words
- **Zod schema-driven LLM output** — `assistantResponseSchema` in `lib/schemas.ts` with `chat.parse`
- **Shared API service** — `lib/api-service.ts` centralizes fetch logic with `AbortController`
- **Context memoization** — `useMemo` prevents unnecessary re-renders
