import { describe, it, expect } from "vitest";
import {
  findModel,
  buildEndpointPath,
  getModelsByType,
  listModelAliases,
  allModels,
} from "../../src/registry/index.js";

describe("registry", () => {
  describe("allModels", () => {
    it("contains 25 total models", () => {
      expect(allModels).toHaveLength(25);
    });

    it("has 15 image models", () => {
      expect(getModelsByType("image")).toHaveLength(15);
    });

    it("has 7 video models", () => {
      expect(getModelsByType("video")).toHaveLength(7);
    });

    it("has 3 enhance models", () => {
      expect(getModelsByType("enhance")).toHaveLength(3);
    });

    it("has unique aliases across all models", () => {
      const aliases = allModels.map((m) => m.alias);
      expect(new Set(aliases).size).toBe(aliases.length);
    });
  });

  describe("findModel", () => {
    it("finds model by alias", () => {
      const model = findModel("flux", "image");
      expect(model).toBeDefined();
      expect(model!.alias).toBe("flux");
      expect(model!.type).toBe("image");
    });

    it("finds model by display name (case-insensitive)", () => {
      const model = findModel("Flux (Dev)", "image");
      expect(model).toBeDefined();
      expect(model!.alias).toBe("flux");
    });

    it("returns undefined for unknown model", () => {
      expect(findModel("nonexistent", "image")).toBeUndefined();
    });

    it("returns undefined when type doesn't match", () => {
      expect(findModel("flux", "video")).toBeUndefined();
    });

    it("finds video model by alias", () => {
      const model = findModel("veo-3.1", "video");
      expect(model).toBeDefined();
      expect(model!.type).toBe("video");
    });

    it("finds enhance model by alias", () => {
      const model = findModel("topaz", "enhance");
      expect(model).toBeDefined();
      expect(model!.type).toBe("enhance");
    });
  });

  describe("buildEndpointPath", () => {
    it("builds correct path for image model", () => {
      const model = findModel("flux", "image")!;
      expect(buildEndpointPath(model)).toBe(
        "/generate/image/bfl/flux-1-dev",
      );
    });

    it("builds correct path for video model", () => {
      const model = findModel("veo-3.1", "video")!;
      expect(buildEndpointPath(model)).toBe(
        "/generate/video/google/veo-3.1",
      );
    });

    it("builds correct path for enhance model", () => {
      const model = findModel("topaz", "enhance")!;
      expect(buildEndpointPath(model)).toBe(
        "/generate/enhance/topaz/standard",
      );
    });
  });

  describe("listModelAliases", () => {
    it("returns all image model aliases", () => {
      const aliases = listModelAliases("image");
      expect(aliases).toContain("flux");
      expect(aliases).toContain("gpt-image");
      expect(aliases).toHaveLength(15);
    });

    it("returns all video model aliases", () => {
      const aliases = listModelAliases("video");
      expect(aliases).toContain("veo-3.1");
      expect(aliases).toHaveLength(7);
    });
  });
});
