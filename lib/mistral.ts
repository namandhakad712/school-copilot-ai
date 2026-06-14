import { Mistral } from "@mistralai/mistralai";

let client: Mistral | null = null;

export function getMistralClient(): Mistral {
  if (!client) {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) {
      throw new Error("MISTRAL_API_KEY environment variable is not set");
    }
    client = new Mistral({ apiKey });
  }
  return client;
}
