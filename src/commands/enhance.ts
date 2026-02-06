import { Command } from "commander";
import { KreaClient } from "../client/api.js";
import { pollUntilComplete } from "../client/poller.js";
import { findModel, buildEndpointPath, listModelAliases } from "../registry/index.js";
import type { EnhanceOptions } from "../types/cli.js";
import { validateUrl, validateScale } from "../utils/validation.js";
import { printResult, printNoPoll } from "../utils/output.js";
import { handleError } from "../utils/errors.js";

export function createEnhanceCommand(): Command {
  return new Command("enhance")
    .description("Enhance/upscale images with a specified model")
    .argument("<model>", `Model alias (${listModelAliases("enhance").join(", ")})`)
    .requiredOption("--image-url <url>", "Image URL to enhance")
    .option("--scale <n>", "Upscale factor (1-8)", parseIntArg)
    .option("-p, --prompt <text>", "Optional guidance prompt")
    .action(async (modelAlias: string, opts: EnhanceOptions) => {
      try {
        const model = findModel(modelAlias, "enhance");
        if (!model) {
          const available = listModelAliases("enhance").join(", ");
          throw new Error(
            `Unknown enhance model "${modelAlias}". Available: ${available}`,
          );
        }

        validateUrl(opts.imageUrl, "--image-url");
        validateScale(opts.scale);

        const body: Record<string, unknown> = { imageUrl: opts.imageUrl };
        if (opts.scale !== undefined) body.scale = opts.scale;
        if (opts.prompt !== undefined) body.prompt = opts.prompt;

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
