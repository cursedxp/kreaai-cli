import type { GenerationType, ModelDefinition } from "../types/models.js";
import { imageModels } from "./image-models.js";
import { videoModels } from "./video-models.js";
import { enhanceModels } from "./enhance-models.js";

export const allModels: ModelDefinition[] = [
  ...imageModels,
  ...videoModels,
  ...enhanceModels,
];

export function getModelsByType(type: GenerationType): ModelDefinition[] {
  return allModels.filter((m) => m.type === type);
}

export function findModel(
  query: string,
  type: GenerationType,
): ModelDefinition | undefined {
  const lower = query.toLowerCase();
  const models = getModelsByType(type);
  return (
    models.find((m) => m.alias === lower) ??
    models.find((m) => m.endpoint.toLowerCase() === lower) ??
    models.find((m) => m.displayName.toLowerCase() === lower)
  );
}

export function buildEndpointPath(model: ModelDefinition): string {
  return `/generate/${model.type}/${model.endpoint}`;
}

export function listModelAliases(type: GenerationType): string[] {
  return getModelsByType(type).map((m) => m.alias);
}
