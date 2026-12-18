import { readFileSync } from 'node:fs';
import readline from 'node:readline';

import { LLMRouter } from './router/index.js';

function logPrompt(system, user, label) {
  const preview = user.length <= 200 ? user : `${user.slice(0, 200)}...`;
  process.stderr.write(
    `\n[${label}]\n--- system ---\n${system}\n--- user ---\n${preview}\n\n`
  );
}

const EXIT_WORDS = new Set(['done', 'exit', 'quit', 'q', '']);

export function cmdProofread(filePath, system, config) {
  const text = readFileSync(filePath, 'utf8');
  if (config.verbose) {
    logPrompt(system, text, 'proofread');
  }

  const router = new LLMRouter();
  const { response } = router.request({
    systemPrompt: `${system}\n\nText:\n${text}`,
    modelName: config.model ?? undefined,
  });
  process.stdout.write(`${response}\n`);
  return 0;
}

function buildReviseUserMessage(draft, feedback) {
  if (feedback === null) {
    return draft;
  }
  return (
    `Current draft:\n${draft}\n\n` +
    `Reviewer feedback: ${feedback}\n\n` +
    'Apply the feedback and return the revised draft only, with no preamble.'
  );
}

// Reads a single line from stdin, returning null on EOF (mirrors Python's input() raising EOFError).
function prompt(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
    rl.on('close', () => resolve(null));
  });
}

export async function cmdRevise(filePath, system, maxRounds, config) {
  const router = new LLMRouter();
  let draft = readFileSync(filePath, 'utf8');
  let feedback = null;

  for (let i = 0; i < maxRounds; i += 1) {
    const userMessage = buildReviseUserMessage(draft, feedback);
    if (config.verbose) {
      logPrompt(system, userMessage, `revise round ${i + 1}`);
    }

    const { response } = router.request({
      systemPrompt: `${system}\n\nText:\n${userMessage}`,
      modelName: config.model ?? undefined,
    });
    draft = response;
    process.stdout.write(`\n--- round ${i + 1} ---\n`);
    process.stdout.write(`${draft}\n`);

    if (i === maxRounds - 1) {
      process.stdout.write('\n(reached max rounds)\n');
      break;
    }

    const answer = await prompt("\nFeedback (or 'done' to stop): ");
    if (answer === null) {
      break;
    }
    feedback = answer.trim();
    if (EXIT_WORDS.has(feedback.toLowerCase())) {
      break;
    }
  }

  return 0;
}
