import { describe, it, expect } from "vitest";
import {
  validatePrompt,
  validateDimension,
  validateUrl,
  validatePositiveNumber,
  validateScale,
  validateAspectRatio,
} from "../../src/utils/validation.js";

describe("validation", () => {
  describe("validatePrompt", () => {
    it("returns trimmed prompt", () => {
      expect(validatePrompt("  hello world  ")).toBe("hello world");
    });

    it("throws on empty string", () => {
      expect(() => validatePrompt("")).toThrow("--prompt");
    });

    it("throws on whitespace-only string", () => {
      expect(() => validatePrompt("   ")).toThrow("--prompt");
    });

    it("throws on undefined", () => {
      expect(() => validatePrompt(undefined)).toThrow("--prompt");
    });
  });

  describe("validateDimension", () => {
    it("returns valid dimension", () => {
      expect(validateDimension(512, "--width")).toBe(512);
    });

    it("returns undefined for undefined input", () => {
      expect(validateDimension(undefined, "--width")).toBeUndefined();
    });

    it("throws on non-integer", () => {
      expect(() => validateDimension(512.5, "--width")).toThrow("integer");
    });

    it("throws on value below 64", () => {
      expect(() => validateDimension(32, "--width")).toThrow("between 64");
    });

    it("throws on value above 4096", () => {
      expect(() => validateDimension(8000, "--width")).toThrow("4096");
    });
  });

  describe("validateUrl", () => {
    it("returns valid URL", () => {
      expect(validateUrl("https://example.com/img.png", "--image-url")).toBe(
        "https://example.com/img.png",
      );
    });

    it("returns undefined for undefined input", () => {
      expect(validateUrl(undefined, "--image-url")).toBeUndefined();
    });

    it("throws on invalid URL", () => {
      expect(() => validateUrl("not-a-url", "--image-url")).toThrow("valid URL");
    });
  });

  describe("validatePositiveNumber", () => {
    it("returns valid positive number", () => {
      expect(validatePositiveNumber(7.5, "--guidance")).toBe(7.5);
    });

    it("returns undefined for undefined input", () => {
      expect(validatePositiveNumber(undefined, "--guidance")).toBeUndefined();
    });

    it("throws on zero", () => {
      expect(() => validatePositiveNumber(0, "--guidance")).toThrow("positive");
    });

    it("throws on negative", () => {
      expect(() => validatePositiveNumber(-1, "--guidance")).toThrow("positive");
    });
  });

  describe("validateScale", () => {
    it("returns valid scale", () => {
      expect(validateScale(4)).toBe(4);
    });

    it("returns undefined for undefined input", () => {
      expect(validateScale(undefined)).toBeUndefined();
    });

    it("throws on value below 1", () => {
      expect(() => validateScale(0)).toThrow("between 1 and 8");
    });

    it("throws on value above 8", () => {
      expect(() => validateScale(16)).toThrow("between 1 and 8");
    });

    it("throws on non-integer", () => {
      expect(() => validateScale(2.5)).toThrow("integer");
    });
  });

  describe("validateAspectRatio", () => {
    it("returns valid ratio", () => {
      expect(validateAspectRatio("16:9")).toBe("16:9");
    });

    it("returns undefined for undefined input", () => {
      expect(validateAspectRatio(undefined)).toBeUndefined();
    });

    it("throws on invalid format", () => {
      expect(() => validateAspectRatio("wide")).toThrow("W:H");
    });

    it("throws on missing colon", () => {
      expect(() => validateAspectRatio("169")).toThrow("W:H");
    });
  });
});
