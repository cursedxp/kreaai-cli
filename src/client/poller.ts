import ora from "ora";
import type { KreaClient } from "./api.js";
import type { JobResponse } from "../types/api.js";

export interface PollOptions {
  intervalMs: number;
  timeoutMs: number;
  jsonMode: boolean;
}

export async function pollUntilComplete(
  client: KreaClient,
  jobId: string,
  options: PollOptions,
): Promise<JobResponse> {
  const { intervalMs, timeoutMs, jsonMode } = options;
  const showSpinner = !jsonMode && process.stdout.isTTY;
  const spinner = showSpinner ? ora(`Waiting for job ${jobId}...`).start() : null;

  const deadline = Date.now() + timeoutMs;

  try {
    while (Date.now() < deadline) {
      const job = await client.getJob(jobId);

      if (spinner) {
        spinner.text = `Job ${jobId}: ${job.status}`;
      }

      if (job.status === "completed") {
        spinner?.succeed(`Job ${jobId} completed.`);
        return job;
      }

      if (job.status === "failed") {
        spinner?.fail(`Job ${jobId} failed.`);
        throw new Error(
          `Job failed: ${job.error ?? "Unknown error"}`,
        );
      }

      if (job.status === "cancelled") {
        spinner?.fail(`Job ${jobId} cancelled.`);
        throw new Error("Job was cancelled.");
      }

      await sleep(intervalMs);
    }

    spinner?.fail("Timed out.");
    throw new Error(
      `Job ${jobId} did not complete within ${timeoutMs / 1000}s. Use --no-poll to get the job ID immediately.`,
    );
  } catch (err) {
    spinner?.stop();
    throw err;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
