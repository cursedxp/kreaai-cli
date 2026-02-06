export function validatePrompt(prompt: string | undefined): string {
  if (!prompt || prompt.trim().length === 0) {
    throw new Error("--prompt (-p) is required and cannot be empty.");
  }
  return prompt.trim();
}

export function validateDimension(
  value: number | undefined,
  name: string,
): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isInteger(value) || value < 64 || value > 4096) {
    throw new Error(`${name} must be an integer between 64 and 4096.`);
  }
  return value;
}

export function validateUrl(
  url: string | undefined,
  name: string,
): string | undefined {
  if (url === undefined) return undefined;
  try {
    new URL(url);
    return url;
  } catch {
    throw new Error(`${name} must be a valid URL.`);
  }
}

export function validatePositiveNumber(
  value: number | undefined,
  name: string,
): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || value <= 0) {
    throw new Error(`${name} must be a positive number.`);
  }
  return value;
}

export function validateScale(value: number | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isInteger(value) || value < 1 || value > 8) {
    throw new Error("--scale must be an integer between 1 and 8.");
  }
  return value;
}

export function validateAspectRatio(
  value: string | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  if (!/^\d+:\d+$/.test(value)) {
    throw new Error('--aspect-ratio must be in format "W:H" (e.g., "16:9").');
  }
  return value;
}
