import { describe, it, expect, vi } from "vitest";
import { pollUntilComplete } from "../../src/client/poller.js";
import type { KreaClient } from "../../src/client/api.js";
import type { JobResponse } from "../../src/types/api.js";

function mockClient(responses: JobResponse[]): KreaClient {
  let callIndex = 0;
  return {
    getJob: vi.fn(async () => {
      const resp = responses[callIndex];
      if (callIndex < responses.length - 1) callIndex++;
      return resp;
    }),
  } as unknown as KreaClient;
}

const base = {
  created_at: "2025-01-01T00:00:00Z",
  type: "flux",
};

describe("pollUntilComplete", () => {
  it("returns immediately when job is already completed", async () => {
    const client = mockClient([
      {
        ...base,
        job_id: "job-1",
        status: "completed",
        completed_at: "2025-01-01T00:00:10Z",
        result: { urls: ["https://gen.krea.ai/img.png"] },
      },
    ]);

    const result = await pollUntilComplete(client, "job-1", {
      intervalMs: 10,
      timeoutMs: 1000,
      jsonMode: true,
    });

    expect(result.status).toBe("completed");
    expect(client.getJob).toHaveBeenCalledTimes(1);
  });

  it("polls until completed", async () => {
    const client = mockClient([
      { ...base, job_id: "job-2", status: "scheduled", completed_at: null, result: null },
      { ...base, job_id: "job-2", status: "processing", completed_at: null, result: null },
      {
        ...base,
        job_id: "job-2",
        status: "completed",
        completed_at: "2025-01-01T00:00:10Z",
        result: { urls: ["https://gen.krea.ai/img.png"] },
      },
    ]);

    const result = await pollUntilComplete(client, "job-2", {
      intervalMs: 10,
      timeoutMs: 5000,
      jsonMode: true,
    });

    expect(result.status).toBe("completed");
    expect(client.getJob).toHaveBeenCalledTimes(3);
  });

  it("throws on job failure", async () => {
    const client = mockClient([
      {
        ...base,
        job_id: "job-3",
        status: "failed",
        completed_at: null,
        result: null,
        error: "Out of memory",
      },
    ]);

    await expect(
      pollUntilComplete(client, "job-3", {
        intervalMs: 10,
        timeoutMs: 1000,
        jsonMode: true,
      }),
    ).rejects.toThrow("Out of memory");
  });

  it("throws on job cancellation", async () => {
    const client = mockClient([
      { ...base, job_id: "job-4", status: "cancelled", completed_at: null, result: null },
    ]);

    await expect(
      pollUntilComplete(client, "job-4", {
        intervalMs: 10,
        timeoutMs: 1000,
        jsonMode: true,
      }),
    ).rejects.toThrow("cancelled");
  });

  it("throws on timeout", async () => {
    const client = mockClient([
      { ...base, job_id: "job-5", status: "processing", completed_at: null, result: null },
    ]);

    await expect(
      pollUntilComplete(client, "job-5", {
        intervalMs: 10,
        timeoutMs: 50,
        jsonMode: true,
      }),
    ).rejects.toThrow("did not complete");
  });
});
