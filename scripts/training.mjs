#!/usr/bin/env node
// The course CLI. Your coding agent runs it for you:
//   npx -y github:oxsecurity/megalinter-training <command>
import { pathToFileURL } from "node:url";
import { parseArgs } from "./lib/util.mjs";
import { claim } from "./training/claim.mjs";
import { check, status } from "./training/check.mjs";
import { init } from "./training/init.mjs";
import { scaffold } from "./training/scaffold.mjs";
import { teammate } from "./training/teammate.mjs";

const HELP = `MegaLinter training, the course CLI

  init                     Turn your fork into the Patchwork repository (Lab 1.2)
  check --lab <N.M>        Check one lab of your work
  check --level <N>        Check every lab of a level
  status                   Show which labs pass
  teammate <N.M>           Open the pull request of a teammate (Labs 2.1, 2.10, 3.10)
  scaffold <cli|legacy> <folder>
                           Write a Level 3 project into a new folder
  claim --level <N>        Open the badge claim form

Options: --gitlab <project url> (Level 3), --json
`;

const commands = { init, check, status, teammate, scaffold, claim };

export async function main(argv) {
  const args = parseArgs(argv);
  const name = args._[0];
  if (!name || name === "help" || args.help || !commands[name]) {
    console.log(HELP);
    return name && !commands[name] && name !== "help" ? 2 : 0;
  }
  return (await commands[name](args)) ?? 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href || process.argv[1]?.endsWith("megalinter-training")) {
  // exitCode, not process.exit(): on Windows, exiting while fetch closes its sockets aborts Node with
  // "Assertion failed: !(handle->flags & UV_HANDLE_CLOSING)" after the output, and a failing exit code
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      console.error(`\n${error.message}`);
      process.exitCode = 1;
    },
  );
}
