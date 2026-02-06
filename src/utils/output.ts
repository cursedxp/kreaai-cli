import type { JobResponse } from "../types/api.js";

export function formatJobJson(job: JobResponse): string {
  return JSON.stringify(job, null, 2);
}

export function formatNoPollJson(jobId: string): string {
  return JSON.stringify({ job_id: jobId, status: "scheduled" }, null, 2);
}

export function formatUrls(job: JobResponse): string {
  const urls = getUrls(job);
  if (urls.length === 0) {
    return `Job ${job.job_id} completed with no output assets.`;
  }
  return urls.join("\n");
}

export function getUrls(job: JobResponse): string[] {
  if (!job.result) return [];
  return job.result.urls ?? [];
}

export function printResult(
  job: JobResponse,
  jsonMode: boolean,
): void {
  if (jsonMode) {
    process.stdout.write(formatJobJson(job) + "\n");
  } else {
    process.stdout.write(formatUrls(job) + "\n");
  }
}

export function printNoPoll(jobId: string, jsonMode: boolean): void {
  if (jsonMode) {
    process.stdout.write(formatNoPollJson(jobId) + "\n");
  } else {
    process.stdout.write(`${jobId}\n`);
  }
}
