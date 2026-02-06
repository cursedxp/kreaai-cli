import { Command } from "commander";
import { KreaClient } from "../client/api.js";
import { pollUntilComplete } from "../client/poller.js";
import { findModel, buildEndpointPath, listModelAliases } from "../registry/index.js";
import type { ImageOptions } from "../types/cli.js";
import {
  validatePrompt,
  validateDimension,
  validateUrl,
  validatePositiveNumber,
  validateAspectRatio,
} from "../utils/validation.js";
import { printResult, printNoPoll } from "../utils/output.js";
import { handleError } from "../utils/errors.js";

export function createImageCommand(): Command {
  return new Command("image")
    .description("Generate images with a specified model")
    .argument("<model>", `Model alias (${listModelAliases("image").join(", ")})`)
    .requiredOption("-p, --prompt <text>", "Generation prompt")
    .option("--width <n>", "Image width in pixels", parseIntArg)
    .option("--height <n>", "Image height in pixels", parseIntArg)
    .option("--steps <n>", "Number of inference steps", parseIntArg)
    .option("--seed <n>", "Random seed", parseIntArg)
    .option("--guidance <n>", "Guidance scale", parseFloatArg)
    .option("--strength <n>", "Image-to-image strength (0-1)", parseFloatArg)
    .option("--image-url <url>", "Input image URL for img2img")
    .option("--aspect-ratio <ratio>", "Aspect ratio (e.g., 16:9)")
    .action(async (modelAlias: string, opts: ImageOptions) => {
      try {
        const model = findModel(modelAlias, "image");
        if (!model) {
          const available = listModelAliases("image").join(", ");
          throw new Error(
            `Unknown image model "${modelAlias}". Available: ${available}`,
          );
        }

        const prompt = validatePrompt(opts.prompt);
        validateDimension(opts.width, "--width");
        validateDimension(opts.height, "--height");
        validateUrl(opts.imageUrl, "--image-url");
        validatePositiveNumber(opts.guidance, "--guidance");
        validateAspectRatio(opts.aspectRatio);

        const body: Record<string, unknown> = { prompt };
        if (opts.width !== undefined) body.width = opts.width;
        if (opts.height !== undefined) body.height = opts.height;
        if (opts.steps !== undefined) body.steps = opts.steps;
        if (opts.seed !== undefined) body.seed = opts.seed;
        if (opts.guidance !== undefined) body.guidance = opts.guidance;
        if (opts.strength !== undefined) body.strength = opts.strength;
        if (opts.imageUrl !== undefined) body.imageUrl = opts.imageUrl;
        if (opts.aspectRatio !== undefined) body.aspectRatio = opts.aspectRatio;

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

function parseFloatArg(value: string): number {
  const n = parseFloat(value);
  if (isNaN(n)) throw new Error(`Expected number, got "${value}"`);
  return n;
}
