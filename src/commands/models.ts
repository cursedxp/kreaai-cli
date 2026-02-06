import chalk from "chalk";
import { Command } from "commander";
import type { GenerationType, ModelDefinition } from "../types/models.js";
import type { ModelsOptions } from "../types/cli.js";
import { allModels, getModelsByType } from "../registry/index.js";

export function createModelsCommand(): Command {
  return new Command("models")
    .description("List available models")
    .argument("[type]", "Filter by type: image, video, enhance")
    .option("--sort <field>", "Sort by: name, cost, speed", "name")
    .action((type: string | undefined, opts: ModelsOptions) => {
      try {
        let models: ModelDefinition[];

        if (type) {
          if (!["image", "video", "enhance"].includes(type)) {
            throw new Error(
              `Invalid type "${type}". Must be image, video, or enhance.`,
            );
          }
          models = getModelsByType(type as GenerationType);
        } else {
          models = [...allModels];
        }

        models = sortModels(models, opts.sort ?? "name");

        if (opts.json) {
          const output = models.map((m) => ({
            alias: m.alias,
            displayName: m.displayName,
            type: m.type,
            endpoint: m.endpoint,
            computeUnits: m.computeUnits,
            avgSeconds: m.avgSeconds,
            description: m.description,
          }));
          process.stdout.write(JSON.stringify(output, null, 2) + "\n");
          return;
        }

        printModelsTable(models);
      } catch (err) {
        if (err instanceof Error) {
          process.stderr.write(`Error: ${err.message}\n`);
        }
        process.exit(1);
      }
    });
}

function sortModels(
  models: ModelDefinition[],
  sort: string,
): ModelDefinition[] {
  switch (sort) {
    case "cost":
      return models.sort((a, b) => getCost(a) - getCost(b));
    case "speed":
      return models.sort((a, b) => getSpeed(a) - getSpeed(b));
    case "name":
    default:
      return models.sort((a, b) => a.alias.localeCompare(b.alias));
  }
}

function getCost(m: ModelDefinition): number {
  if (typeof m.computeUnits === "number") return m.computeUnits;
  const values = Object.values(m.computeUnits);
  return Math.min(...values);
}

function getSpeed(m: ModelDefinition): number {
  if (typeof m.avgSeconds === "number") return m.avgSeconds;
  const values = Object.values(m.avgSeconds);
  return Math.min(...values);
}

function formatCost(cu: number | Record<string, number>): string {
  if (typeof cu === "number") return String(cu);
  return Object.entries(cu)
    .map(([k, v]) => `${k}:${v}`)
    .join("/");
}

function formatSpeed(s: number | Record<string, number>): string {
  if (typeof s === "number") return `~${s}s`;
  return Object.entries(s)
    .map(([k, v]) => `${k}:~${v}s`)
    .join("/");
}

function printModelsTable(models: ModelDefinition[]): void {
  const typeColors: Record<string, (s: string) => string> = {
    image: chalk.cyan,
    video: chalk.magenta,
    enhance: chalk.green,
  };

  const header = `${"Alias".padEnd(20)} ${"Type".padEnd(10)} ${"CU".padEnd(16)} ${"Speed".padEnd(20)} Description`;
  process.stdout.write(chalk.bold(header) + "\n");
  process.stdout.write("─".repeat(header.length) + "\n");

  for (const m of models) {
    const colorFn = typeColors[m.type] ?? ((s: string) => s);
    const line = `${m.alias.padEnd(20)} ${colorFn(m.type.padEnd(10))} ${formatCost(m.computeUnits).padEnd(16)} ${formatSpeed(m.avgSeconds).padEnd(20)} ${m.description ?? ""}`;
    process.stdout.write(line + "\n");
  }

  process.stdout.write(`\n${models.length} model(s)\n`);
}
