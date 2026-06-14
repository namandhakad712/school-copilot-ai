import type { AssistantResponse } from "./types";
import { assistantResponseSchema } from "./schemas";

export interface ApiResponse extends AssistantResponse {
  audio_base64?: string;
  transcript: string;
  curriculum_matches: Array<{
    topic: string;
    chapter: string;
    subject: string;
    class_range: string;
    score: number;
  }>;
  pipeline_ms: number;
  timing_ms: { stt: number; llm: number; tts: number };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface SendRequestParams {
  text?: string;
  audio?: Blob;
  image?: Blob;
  voice: string;
  classLevel: string;
  history: string[];
}

export async function sendAssistantRequest(
  params: SendRequestParams,
  signal?: AbortSignal,
): Promise<ApiResponse> {
  const formData = new FormData();

  if (params.text) {
    formData.append("text", params.text);
  } else if (params.audio) {
    formData.append("audio", params.audio, "recording.webm");
  }

  if (params.image) {
    formData.append("image", params.image, "upload.jpeg");
  }

  formData.append("voice", params.voice);
  if (params.classLevel) formData.append("class", params.classLevel);
  if (params.history.length > 0) {
    const history = params.history.slice(0, 6).map((h) => ({
      role: "user" as const,
      content: h,
    }));
    formData.append("history", JSON.stringify(history));
  }

  const res = await fetch("/api/assistant", {
    method: "POST",
    body: formData,
    signal,
  });

  const data = await res.json();

  if (!res.ok || data.error) {
    throw new ApiError(
      (data.error as string) || `Server error (${res.status})`,
      res.status,
    );
  }

  const result = assistantResponseSchema.safeParse(data);
  if (!result.success) {
    throw new ApiError("Invalid response format from server", 500);
  }

  return data as ApiResponse;
}
