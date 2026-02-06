export function getApiKey(): string {
  const key = process.env.KREA_API_KEY;
  if (!key) {
    throw new Error(
      "KREA_API_KEY environment variable is required.\nSet it with: export KREA_API_KEY=your_key_here",
    );
  }
  return key;
}

export const BASE_URL = "https://api.krea.ai";
export const DEFAULT_TIMEOUT = 300_000;
