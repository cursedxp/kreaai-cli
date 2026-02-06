export interface GlobalOptions {
  json: boolean;
  noPoll: boolean;
  timeout: number;
}

export interface ImageOptions extends GlobalOptions {
  prompt: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  guidance?: number;
  strength?: number;
  imageUrl?: string;
  aspectRatio?: string;
}

export interface VideoOptions extends GlobalOptions {
  prompt: string;
  duration?: number;
  aspectRatio?: string;
  mode?: "std" | "pro";
  startImage?: string;
  endImage?: string;
  seed?: number;
}

export interface EnhanceOptions extends GlobalOptions {
  imageUrl: string;
  scale?: number;
  prompt?: string;
}

export interface ModelsOptions extends GlobalOptions {
  sort?: "name" | "cost" | "speed";
}
