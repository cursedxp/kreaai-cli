export type GenerationType = "image" | "video" | "enhance";

export interface ModelDefinition {
  alias: string;
  displayName: string;
  type: GenerationType;
  endpoint: string;
  computeUnits: number | Record<string, number>;
  avgSeconds: number | Record<string, number>;
  pollIntervalMs: number;
  description?: string;
}
