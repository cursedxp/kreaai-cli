import { BASE_URL, getApiKey } from "../utils/config.js";
import { ApiError } from "../utils/errors.js";
import type { JobResponse, SubmitJobResponse } from "../types/api.js";

export class KreaClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(apiKey?: string, baseUrl?: string) {
    this.apiKey = apiKey ?? getApiKey();
    this.baseUrl = baseUrl ?? BASE_URL;
  }

  async request<T = unknown>(
    method: string,
    path: string,
    body?: Record<string, unknown>,
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      const message = httpErrorMessage(res.status, text);
      throw new ApiError(message, res.status, text);
    }

    return res.json() as Promise<T>;
  }

  async submitJob(
    path: string,
    body: Record<string, unknown>,
  ): Promise<string> {
    const data = await this.request<SubmitJobResponse>("POST", path, body);
    return data.job_id;
  }

  async getJob(jobId: string): Promise<JobResponse> {
    return this.request<JobResponse>("GET", `/jobs/${jobId}`);
  }
}

function httpErrorMessage(status: number, body: string): string {
  switch (status) {
    case 401:
      return "Authentication failed. Check your KREA_API_KEY.";
    case 402:
      return "Insufficient credits. Top up at https://krea.ai.";
    case 429:
      return "Rate limited. Please wait and try again.";
    case 400: {
      try {
        const parsed = JSON.parse(body);
        return `Bad request: ${parsed.message ?? parsed.error ?? body}`;
      } catch {
        return `Bad request: ${body}`;
      }
    }
    default:
      return `API error (${status}): ${body || "Unknown error"}`;
  }
}
