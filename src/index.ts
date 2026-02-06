import { Command } from "commander";
import { createImageCommand } from "./commands/image.js";
import { createVideoCommand } from "./commands/video.js";
import { createEnhanceCommand } from "./commands/enhance.js";
import { createModelsCommand } from "./commands/models.js";
import { DEFAULT_TIMEOUT } from "./utils/config.js";

const program = new Command();

program
  .name("krea")
  .description("CLI for Krea AI image/video generation and enhancement")
  .version("0.1.0")
  .option("--json", "Output structured JSON", false)
  .option("--no-poll", "Return job ID immediately without polling")
  .option(
    "--timeout <ms>",
    "Maximum poll wait in milliseconds",
    (v) => parseInt(v, 10),
    DEFAULT_TIMEOUT,
  );

// Propagate global options to subcommands
program.hook("preSubcommand", (thisCommand, subcommand) => {
  const globalOpts = thisCommand.opts();
  const subOpts = subcommand.opts();
  subcommand.setOptionValue("json", subOpts.json ?? globalOpts.json);
  subcommand.setOptionValue("noPoll", subOpts.noPoll ?? !globalOpts.poll);
  subcommand.setOptionValue("timeout", subOpts.timeout ?? globalOpts.timeout);
});

program.addCommand(createImageCommand());
program.addCommand(createVideoCommand());
program.addCommand(createEnhanceCommand());
program.addCommand(createModelsCommand());

program.parse();
