import type { ModelDefinition } from "../types/models.js";

export const enhanceModels: ModelDefinition[] = [
  {
    alias: "topaz",
    displayName: "Topaz",
    type: "enhance",
    endpoint: "topaz/standard",
    computeUnits: 4,
    avgSeconds: 10,
    pollIntervalMs: 2000,
    description: "Standard AI upscaling and enhancement",
  },
  {
    alias: "topaz-generative",
    displayName: "Topaz Generative",
    type: "enhance",
    endpoint: "topaz/generative",
    computeUnits: 8,
    avgSeconds: 15,
    pollIntervalMs: 2000,
    description: "Generative AI upscaling with detail synthesis",
  },
  {
    alias: "bloom",
    displayName: "Bloom",
    type: "enhance",
    endpoint: "bloom/standard",
    computeUnits: 4,
    avgSeconds: 8,
    pollIntervalMs: 2000,
    description: "Image enhancement and restoration",
  },
];
