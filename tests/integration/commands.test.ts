import { describe, it, expect } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";

const exec = promisify(execFile);
const CLI = resolve(import.meta.dirname, "../../dist/index.js");

function run(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return exec("node", [CLI, ...args], {
    env: { ...process.env, KREA_API_KEY: "test-key" },
  }).catch((err) => ({
    stdout: err.stdout ?? "",
    stderr: err.stderr ?? "",
  }));
}

describe("CLI commands (integration)", () => {
  describe("krea --help", () => {
    it("shows help text", async () => {
      const { stdout } = await run(["--help"]);
      expect(stdout).toContain("krea");
      expect(stdout).toContain("image");
      expect(stdout).toContain("video");
      expect(stdout).toContain("enhance");
      expect(stdout).toContain("models");
    });
  });

  describe("krea --version", () => {
    it("shows version", async () => {
      const { stdout } = await run(["--version"]);
      expect(stdout.trim()).toBe("0.1.0");
    });
  });

  describe("krea models", () => {
    it("lists all models", async () => {
      const { stdout } = await run(["models"]);
      expect(stdout).toContain("flux");
      expect(stdout).toContain("veo-3.1");
      expect(stdout).toContain("topaz");
      expect(stdout).toContain("25 model(s)");
    });

    it("filters by image type", async () => {
      const { stdout } = await run(["models", "image"]);
      expect(stdout).toContain("flux");
      expect(stdout).not.toContain("veo-3.1");
      expect(stdout).toContain("15 model(s)");
    });

    it("filters by video type", async () => {
      const { stdout } = await run(["models", "video"]);
      expect(stdout).toContain("veo-3.1");
      expect(stdout).not.toContain("flux ");
      expect(stdout).toContain("7 model(s)");
    });

    it("outputs JSON with --json", async () => {
      const { stdout } = await run(["models", "--json"]);
      const data = JSON.parse(stdout);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(25);
      expect(data[0]).toHaveProperty("alias");
      expect(data[0]).toHaveProperty("type");
    });

    it("rejects invalid type", async () => {
      const { stderr } = await run(["models", "invalid"]);
      expect(stderr).toContain("Invalid type");
    });
  });

  describe("krea image", () => {
    it("shows error for missing prompt", async () => {
      const { stderr } = await run(["image", "flux"]);
      expect(stderr).toContain("--prompt");
    });

    it("shows error for unknown model", async () => {
      const { stderr } = await run(["image", "nonexistent", "-p", "test"]);
      expect(stderr).toContain("Unknown image model");
      expect(stderr).toContain("Available:");
    });

    it("shows help for image command", async () => {
      const { stdout } = await run(["image", "--help"]);
      expect(stdout).toContain("--prompt");
      expect(stdout).toContain("--width");
      expect(stdout).toContain("--height");
      expect(stdout).toContain("--seed");
    });
  });

  describe("krea video", () => {
    it("shows error for unknown model", async () => {
      const { stderr } = await run(["video", "nonexistent", "-p", "test"]);
      expect(stderr).toContain("Unknown video model");
    });

    it("shows help for video command", async () => {
      const { stdout } = await run(["video", "--help"]);
      expect(stdout).toContain("--prompt");
      expect(stdout).toContain("--duration");
      expect(stdout).toContain("--mode");
    });
  });

  describe("krea enhance", () => {
    it("shows error for unknown model", async () => {
      const { stderr } = await run([
        "enhance",
        "nonexistent",
        "--image-url",
        "https://example.com/img.png",
      ]);
      expect(stderr).toContain("Unknown enhance model");
    });

    it("shows help for enhance command", async () => {
      const { stdout } = await run(["enhance", "--help"]);
      expect(stdout).toContain("--image-url");
      expect(stdout).toContain("--scale");
    });
  });
});
