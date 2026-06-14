import { NextResponse } from "next/server";

export async function GET() {
  const apiKeySet = !!process.env.MISTRAL_API_KEY;

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    config: {
      mistralApiKey: apiKeySet,
    },
    models: {
      stt: "voxtral-mini-latest",
      llm: "mistral-large-2512",
      tts: "voxtral-mini-tts-2603",
    },
  });
}
