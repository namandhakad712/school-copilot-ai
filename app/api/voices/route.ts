import { NextRequest, NextResponse } from "next/server";
import { getMistralClient } from "@/lib/mistral";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio") as File | null;
    const name = (formData.get("name") as string) || "Classroom Voice";

    if (!audio || audio.size === 0) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 },
      );
    }

    const audioBytes = new Uint8Array(await audio.arrayBuffer());
    const binary = Array.from(audioBytes)
      .map((b) => String.fromCharCode(b))
      .join("");
    const sampleAudio = btoa(binary);

    const client = getMistralClient();

    const voice = await client.audio.voices.create({
      name,
      sampleAudio,
      sampleFilename: audio.name,
      languages: ["hi", "en"],
    });

    return NextResponse.json({ voiceId: voice.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Voice creation error", { message });
    return NextResponse.json(
      { error: `Voice creation failed: ${message}` },
      { status: 500 },
    );
  }
}
