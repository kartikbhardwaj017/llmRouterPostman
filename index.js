#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs as parseArgv } from 'node:util';

import { cmdScore } from './score.js';
import { cmdProofread, cmdRevise } from './transform.js';

export function logPrompt(system, user, label) {
  const preview = user.length <= 200 ? user : `${user.slice(0, 200)}...`;
  process.stderr.write(
    `\n[${label}]\n--- system ---\n${system}\n--- user ---\n${preview}\n\n`
  );
}

const USAGE = `usage: coach [--model MODEL] [--verbose] {proofread,revise,score} ...

Writing coach CLI.

commands:
  proofread <file>            List proofreading issues in a file.
  revise <file> [--rounds N]  Interactively revise a file. Provide feedback between rounds.
  score <file>                Score writing on multiple criteria and metrics.

global flags:
  --model MODEL               Model to use.
  --verbose                   Print prompts before sending.
`;

function buildConfig(args) {
  return {
    model: args.model,
    verbose: args.verbose,
  };
}

const PROMPTS_FILE = 'prompts.json';

function loadPrompts() {
  return JSON.parse(readFileSync(PROMPTS_FILE, 'utf8'));
}

function loadPrompt(name) {
  const p = loadPrompts();
  const specific = p[name];
  if (!p.base) return specific;
  return `${p.base}\n\n${specific}`;
}

function fail(message) {
  process.stderr.write(`coach: error: ${message}\n`);
  process.stderr.write(USAGE);
  process.exit(2);
}

function parseArgs(argv) {
  let values, positionals;
  try {
    ({ values, positionals } = parseArgv({
      args: argv,
      options: {
        model:   { type: 'string' },
        verbose: { type: 'boolean', default: false },
        rounds:  { type: 'string',  default: '5' },
        help:    { type: 'boolean', short: 'h', default: false },
      },
      allowPositionals: true,
      strict: true,
    }));
  } catch (err) {
    fail(err.message);
  }

  if (values.help) {
    process.stdout.write(USAGE);
    process.exit(0);
  }

  const [command, file] = positionals;

  if (!command) fail('the following arguments are required: command');
  if (!['proofread', 'revise', 'score'].includes(command)) {
    fail(`argument command: invalid choice: '${command}' (choose from 'proofread', 'revise', 'score')`);
  }
  if (!file) fail('the following arguments are required: file');

  const rounds = Number.parseInt(values.rounds, 10);
  if (Number.isNaN(rounds)) fail(`argument --rounds: invalid int value: '${values.rounds}'`);

  return {
    model:   values.model ?? null,
    verbose: values.verbose,
    command,
    file,
    rounds,
  };
}

async function main(argv) {
  const args = parseArgs(argv);
  const config = buildConfig(args);

  if (args.command === 'proofread') {
    const system = loadPrompt('proofread');
    return cmdProofread(args.file, system, config);
  }

  if (args.command === 'revise') {
    const system = loadPrompt('revise');
    return cmdRevise(args.file, system, args.rounds, config);
  }

  if (args.command === 'score') {
    return cmdScore(args.file, config);
  }

  return 1;
}

main(process.argv.slice(2))
  .then((code) => process.exit(code))
  .catch((err) => {
    process.stderr.write(`${err.stack || err}\n`);
    process.exit(1);
  });
