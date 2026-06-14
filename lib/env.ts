export function validateEnv(): { valid: boolean; missing: string[] } {
  const required = ["MISTRAL_API_KEY"] as const;
  const missing: string[] = [];

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  return { valid: missing.length === 0, missing };
}
