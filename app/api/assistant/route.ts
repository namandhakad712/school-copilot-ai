import { NextRequest, NextResponse } from "next/server";
import { assistantResponseSchema } from "@/lib/schemas";
import { retrieveCurriculumContext, formatCurriculumContext } from "@/lib/rag";
import { getMistralClient } from "@/lib/mistral";
import type { AssistantResponse } from "@/lib/types";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const ipRequests = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRequests.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRequests.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) return false;
  entry.count++;
  return true;
}

function prepareTtsText(text: string): string {
  return text
    .replace(/\d+/g, (d) => {
      const num = Number(d);
      if (num === 0) return "zero";
      if (num >= 1000) return d;
      const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
        "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
      ];
      const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
      if (num < 20) return ones[num];
      const t = Math.floor(num / 10);
      const o = num % 10;
      return `${tens[t]}${o ? `-${ones[o]}` : ""}`;
    })
    .replace(/[*_#`~\[\]()<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSystemPrompt(classLevel: string): string {
  const classHint = classLevel
    ? `The current class level is Class ${classLevel}. Tailor explanations and quiz difficulty to this grade.`
    : "The class level ranges from 6 to 10. Tailor explanations and quiz difficulty accordingly.";

  return `You are an expert AI teaching assistant for Haryana government schools using the NCERT/Haryana Board curriculum. Respond exclusively in valid JSON matching the provided schema.

Rules:
1. Language: Fluid conversational Hinglish (Hindi in Latin script + natural English terms). Use words like "bacho", "dekhte hain", "samjhe?", "achha", "chalo". Make it sound like a passionate, energetic teacher connecting with secondary school students.
2. Audio speech: exactly 2-3 concise high-energy sentences. Short enough for TTS but impactful.
3. Mode selection:
   - "SIMPLIFY": When the teacher asks to explain/samjhao a concept. Provide clear, accurate points tailored to the class level. Include a visual_cue describing what to display on the smart board (simple diagrams, analogies, real-world examples).
   - "QUIZ": When the teacher asks for a quiz/test/sawal/practice. Generate 3-4 multiple choice questions with 4 options each. Questions must test real understanding, not just recall.
4. Curriculum context (if provided in the user message) contains NCERT-aligned reference material. Use it to ensure accuracy, but explain concepts in simple Hinglish. Expand beyond the context when appropriate — do not just parrot the reference.
5. Visual cues should be concrete and displayable (e.g. "Show a diagram of the water cycle with labels: evaporation, condensation, precipitation, collection").
6. Quiz questions must be age-appropriate for the indicated class level (grades 6-10). Avoid trivial questions.
7. Never use markdown, emojis, or special characters in audio_speech — it goes directly to TTS. Write it as natural speech.
8. screen_data.title should be a short, catchy topic name (2-5 words).
9. screen_data.points should be 3-5 clear bullet points at a reading level appropriate for the class.
10. ${classHint}`;
}

export async function POST(request: NextRequest) {
  const st = Date.now();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "127.0.0.1";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before sending another request." },
      { status: 429 },
    );
  }

  try {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "MISTRAL_API_KEY not configured. Set it in .env.local" },
        { status: 500 },
      );
    }

    const formData = await request.formData();
    const selectedVoice = formData.get("voice") as string | null;
    const classLevel = (formData.get("class") as string) || "";
    const directText = formData.get("text") as string | null;
    const imageFile = formData.get("image") as File | null;
    const historyRaw = formData.get("history") as string | null;
    const conversationHistory: { role: "user" | "assistant"; content: string }[] = historyRaw
      ? JSON.parse(historyRaw)
      : [];

    const client = getMistralClient();

    let transcribedText: string;
    let sttMs = 0;

    let imageBase64: string | null = null;
    if (imageFile && imageFile.size > 0) {
      const imageBytes = new Uint8Array(await imageFile.arrayBuffer());
      const binary = Array.from(imageBytes).map((b) => String.fromCharCode(b)).join("");
      const mime = imageFile.type || "image/jpeg";
      imageBase64 = `data:${mime};base64,${btoa(binary)}`;
    }

    if (directText) {
      transcribedText = directText;
    } else {
      const audioFile = formData.get("audio") as File | null;
      if (!audioFile) {
        return NextResponse.json(
          { error: "No audio file provided. Send a 'audio' field with the recording." },
          { status: 400 },
        );
      }

      if (audioFile.size === 0) {
        return NextResponse.json(
          { error: "Empty audio recording. Please record again." },
          { status: 400 },
        );
      }

      const audioBytes = new Uint8Array(await audioFile.arrayBuffer());

      const t0 = Date.now();

      const transcription = await client.audio.transcriptions.complete({
        model: "voxtral-mini-latest",
        language: "hi",
        file: {
          fileName: audioFile.name,
          content: audioBytes,
        },
      });

      sttMs = Date.now() - t0;
      transcribedText = transcription.text?.trim();
      if (!transcribedText) {
        return NextResponse.json(
          { error: "No speech detected. Please speak clearly into the microphone." },
          { status: 400 },
        );
      }
    }

    const curriculumMatches = retrieveCurriculumContext(transcribedText);
    const curriculumContext = formatCurriculumContext(curriculumMatches);

    const visionHint = imageBase64
      ? "\n\nThe teacher also uploaded an image. Analyze it carefully and incorporate its content into your explanation."
      : "";

    const systemPrompt = buildSystemPrompt(classLevel) + visionHint;

    const messages: (
      | { role: "system" | "assistant"; content: string }
      | { role: "user"; content: string | Array<{ type: "text"; text: string } | { type: "image_url"; imageUrl: string }> }
    )[] = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const baseText = curriculumContext
      ? `Teacher said: "${transcribedText}"\n\nUseful curriculum reference:\n${curriculumContext}`
      : `Teacher said: "${transcribedText}"`;

    if (imageBase64) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: baseText },
          { type: "image_url", imageUrl: imageBase64 } as never,
        ],
      } as never);
    } else {
      messages.push({ role: "user", content: baseText });
    }

    const t1 = Date.now();

    const chatResponse = await client.chat.parse({
      model: "mistral-large-2512",
      messages,
      responseFormat: assistantResponseSchema,
      maxTokens: 800,
      temperature: 0.3,
      topP: 0.9,
      presencePenalty: 0.1,
      frequencyPenalty: 0.1,
      safePrompt: true,
    });

    const llmMs = Date.now() - t1;

    const choice = chatResponse.choices?.[0]?.message;
    const parsed =
      (choice as { parsed?: AssistantResponse })?.parsed ??
      (typeof choice?.content === "string"
        ? (JSON.parse(choice.content) as AssistantResponse)
        : null);

    if (!parsed) {
      console.error("LLM parse failure", {
        transcribedText,
        choice: typeof choice?.content === "string"
          ? choice.content.slice(0, 500)
          : null,
      });
      return NextResponse.json(
        { error: "Failed to parse assistant response. Please try again." },
        { status: 500 },
      );
    }

    const t2 = Date.now();

    let audioBase64: string | null = null;
    let ttsMs = 0;

    if (selectedVoice) {
      try {
        const cleanTts = prepareTtsText(parsed.audio_speech);
        const speechResponse = await client.audio.speech.complete({
          model: "voxtral-mini-tts-2603",
          input: cleanTts,
          voiceId: selectedVoice,
          responseFormat: "mp3",
        });
        ttsMs = Date.now() - t2;
        audioBase64 = "audioData" in speechResponse
          ? (speechResponse as { audioData: string }).audioData
          : null;
      } catch (ttsError) {
        console.warn("TTS failed, returning text-only response", {
          error: ttsError instanceof Error ? ttsError.message : String(ttsError),
        });
      }
    }

    const elapsed = Date.now() - st;

    console.log("Pipeline complete", {
      sttMs,
      llmMs,
      ttsMs,
      totalMs: elapsed,
      mode: parsed.mode,
      transcript: transcribedText.slice(0, 100),
    });

    return NextResponse.json({
      ...parsed,
      audio_base64: audioBase64 ?? undefined,
      transcript: transcribedText,
      curriculum_matches: curriculumMatches.map((m) => ({
        topic: m.chunk.topic,
        chapter: m.chunk.chapter,
        subject: m.chunk.subject,
        class_range: m.chunk.class_range,
        score: m.score,
      })),
      pipeline_ms: elapsed,
      timing_ms: { stt: sttMs, llm: llmMs, tts: ttsMs },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Assistant API error", { message });
    return NextResponse.json(
      { error: `Server error: ${message}` },
      { status: 500 },
    );
  }
}
