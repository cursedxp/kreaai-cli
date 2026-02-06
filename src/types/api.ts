export interface GenerateImageRequest {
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

export interface GenerateVideoRequest {
  prompt: string;
  duration?: number;
  aspectRatio?: string;
  mode?: "std" | "pro";
  startImageUrl?: string;
  endImageUrl?: string;
  seed?: number;
}

export interface EnhanceRequest {
  imageUrl: string;
  scale?: number;
  prompt?: string;
}

export type GenerateRequest =
  | GenerateImageRequest
  | GenerateVideoRequest
  | EnhanceRequest;

export type JobStatus =
  | "scheduled"
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export interface SubmitJobResponse {
  job_id: string;
  status: JobStatus;
  created_at: string;
  completed_at: string | null;
  type: string;
}

export interface JobResponse {
  job_id: string;
  status: JobStatus;
  created_at: string;
  completed_at: string | null;
  type: string;
  position?: number;
  result?: JobResult | null;
  error?: string | null;
}

export interface JobResult {
  urls?: string[];
}
