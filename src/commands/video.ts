import { Command } from "commander";
import { KreaClient } from "../client/api.js";
import { pollUntilComplete } from "../client/poller.js";
import { findModel, buildEndpointPath, listModelAliases } from "../registry/index.js";
import type { VideoOptions } from "../types/cli.js";
import {
  validatePrompt,
  validateUrl,
  validatePositiveNumber,
  validateAspectRatio,
} from "../utils/validation.js";
import { printResult, printNoPoll } from "../utils/output.js";
import { handleError } from "../utils/errors.js";

export function createVideoCommand(): Command {
  return new Command("video")
    .description("Generate videos with a specified model")
    .argument("<model>", `Model alias (${listModelAliases("video").join(", ")})`)
    .requiredOption("-p, --prompt <text>", "Generation prompt")
    .option("--duration <n>", "Video duration in seconds", parseIntArg)
    .option("--aspect-ratio <ratio>", "Aspect ratio (e.g., 16:9)")
    .option("--mode <mode>", "Generation mode (std or pro)", "std")
    .option("--start-image <url>", "Start frame image URL")
    .option("--end-image <url>", "End frame image URL")
    .option("--seed <n>", "Random seed", parseIntArg)
    .action(async (modelAlias: string, opts: VideoOptions) => {
      try {
        const model = findModel(modelAlias, "video");
        if (!model) {
          const available = listModelAliases("video").join(", ");
          throw new Error(
            `Unknown video model "${modelAlias}". Available: ${available}`,
          );
        }

        const prompt = validatePrompt(opts.prompt);
        validateUrl(opts.startImage, "--start-image");
        validateUrl(opts.endImage, "--end-image");
        validatePositiveNumber(opts.duration, "--duration");
        validateAspectRatio(opts.aspectRatio);

        if (opts.mode && !["std", "pro"].includes(opts.mode)) {
          throw new Error('--mode must be "std" or "pro".');
        }

        const body: Record<string, unknown> = { prompt };
        if (opts.duration !== undefined) body.duration = opts.duration;
        if (opts.aspectRatio !== undefined) body.aspectRatio = opts.aspectRatio;
        if (opts.mode !== undefined) body.mode = opts.mode;
        if (opts.startImage !== undefined) body.startImageUrl = opts.startImage;
        if (opts.endImage !== undefined) body.endImageUrl = opts.endImage;
        if (opts.seed !== undefined) body.seed = opts.seed;

        const client = new KreaClient();
        const path = buildEndpointPath(model);
        const jobId = await client.submitJob(path, body);

        if (opts.noPoll) {
          printNoPoll(jobId, opts.json);
          return;
        }

        const job = await pollUntilComplete(client, jobId, {
          intervalMs: model.pollIntervalMs,
          timeoutMs: opts.timeout,
          jsonMode: opts.json,
        });

        printResult(job, opts.json);
      } catch (err) {
        handleError(err);
      }
    });
}

function parseIntArg(value: string): number {
  const n = parseInt(value, 10);
  if (isNaN(n)) throw new Error(`Expected integer, got "${value}"`);
  return n;
}
