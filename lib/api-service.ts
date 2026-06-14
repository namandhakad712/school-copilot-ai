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

async function parseResponse(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();

  if (!text) {
    throw new ApiError(
      res.ok ? "Empty response from server" : `Server error (${res.status})`,
      res.status,
    );
  }

  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const snippet = text.slice(0, 120).replace(/\s+/g, " ").trim();
    throw new ApiError(
      res.ok
        ? `Invalid server response: ${snippet}`
        : `Server error (${res.status}): ${snippet}`,
      res.status,
    );
  }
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

  const data = await parseResponse(res);

  if (data.error) {
    throw new ApiError(
      String(data.error) || `Server error (${res.status})`,
      res.status,
    );
  }

  if (!res.ok) {
    throw new ApiError(`Server error (${res.status})`, res.status);
  }

  const result = assistantResponseSchema.safeParse(data);
  if (!result.success) {
    throw new ApiError("Invalid response format from server", 500);
  }

  return data as unknown as ApiResponse;
}
