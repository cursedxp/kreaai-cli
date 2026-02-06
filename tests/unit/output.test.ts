import { describe, it, expect } from "vitest";
import {
  formatJobJson,
  formatNoPollJson,
  formatUrls,
  getUrls,
} from "../../src/utils/output.js";
import type { JobResponse } from "../../src/types/api.js";

const completedJob: JobResponse = {
  job_id: "job-123",
  status: "completed",
  created_at: "2025-01-01T00:00:00Z",
  completed_at: "2025-01-01T00:00:10Z",
  type: "flux",
  result: {
    urls: [
      "https://gen.krea.ai/images/img1.png",
      "https://gen.krea.ai/images/img2.png",
    ],
  },
};

const videoJob: JobResponse = {
  job_id: "job-456",
  status: "completed",
  created_at: "2025-01-01T00:00:00Z",
  completed_at: "2025-01-01T00:01:00Z",
  type: "veo",
  result: {
    urls: ["https://gen.krea.ai/videos/vid.mp4"],
  },
};

const emptyJob: JobResponse = {
  job_id: "job-789",
  status: "completed",
  created_at: "2025-01-01T00:00:00Z",
  completed_at: "2025-01-01T00:00:10Z",
  type: "flux",
  result: null,
};

describe("output", () => {
  describe("getUrls", () => {
    it("extracts image URLs", () => {
      const urls = getUrls(completedJob);
      expect(urls).toHaveLength(2);
      expect(urls[0]).toBe("https://gen.krea.ai/images/img1.png");
    });

    it("extracts video URLs", () => {
      const urls = getUrls(videoJob);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toBe("https://gen.krea.ai/videos/vid.mp4");
    });

    it("returns empty array for null result", () => {
      expect(getUrls(emptyJob)).toHaveLength(0);
    });
  });

  describe("formatUrls", () => {
    it("formats URLs one per line", () => {
      const result = formatUrls(completedJob);
      expect(result).toBe(
        "https://gen.krea.ai/images/img1.png\nhttps://gen.krea.ai/images/img2.png",
      );
    });

    it("handles empty result", () => {
      const result = formatUrls(emptyJob);
      expect(result).toContain("no output assets");
    });
  });

  describe("formatJobJson", () => {
    it("formats as indented JSON", () => {
      const result = formatJobJson(completedJob);
      const parsed = JSON.parse(result);
      expect(parsed.job_id).toBe("job-123");
      expect(parsed.status).toBe("completed");
      expect(parsed.result.urls).toHaveLength(2);
    });
  });

  describe("formatNoPollJson", () => {
    it("formats job ID as JSON", () => {
      const result = formatNoPollJson("job-abc");
      const parsed = JSON.parse(result);
      expect(parsed.job_id).toBe("job-abc");
      expect(parsed.status).toBe("scheduled");
    });
  });
});
