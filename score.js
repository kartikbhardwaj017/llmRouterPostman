import { readFileSync } from 'node:fs';

import { LLMRouter } from './router/index.js';

function logPrompt(system, user, label) {
  const preview = user.length <= 200 ? user : `${user.slice(0, 200)}...`;
  process.stderr.write(
    `\n[${label}]\n--- system ---\n${system}\n--- user ---\n${preview}\n\n`
  );
}

function loadSchema() {
  const p = JSON.parse(readFileSync('prompts.json', 'utf8'));
  return { criteria: p.criteria, metrics: p.metrics };
}

function scoreCriterion(router, criterion, text, config) {
  const system =
    `You are evaluating writing on a single dimension: '${criterion.key}'. ` +
    `${criterion.description} ` +
    'Score the user\'s text from 0 to 10. Be strict but fair. ' +
    'Respond with JSON: {"score": <int 0-10>, "reasoning": <one or two sentence justification>}.';
  if (config.verbose) {
    logPrompt(system, text, `criterion: ${criterion.key}`);
  }
  const { response } = router.request({
    systemPrompt: `${system}\n\nText:\n${text}`,
    modelName: config.model ?? undefined,
  });
  return JSON.parse(response);
}

function analyzeMetric(router, metric, text, config) {
  const system =
    'Analyze the user\'s text and return a single LLM-derived metric. ' +
    `${metric.description} ` +
    'Respond with JSON: {"value": <string>, "explanation": <brief justification>}.';
  if (config.verbose) {
    logPrompt(system, text, `metric: ${metric.key}`);
  }
  const { response } = router.request({
    systemPrompt: `${system}\n\nText:\n${text}`,
    modelName: config.model ?? undefined,
  });
  return JSON.parse(response);
}

function printReport(schema, criterionResults, metricResults) {
  process.stdout.write('Criteria\n');
  process.stdout.write(`${'-'.repeat(48)}\n`);
  let totalWeighted = 0.0;
  let totalWeight = 0.0;
  for (const criterion of schema.criteria) {
    const result = criterionResults[criterion.key];
    const score = result.score;
    const weight = criterion.weight;
    process.stdout.write(
      `  ${String(criterion.key).padEnd(14)} ${String(score).padStart(2)}/10   weight=${weight}\n`
    );
    process.stdout.write(`    ${result.reasoning}\n`);
    totalWeighted += score * weight;
    totalWeight += weight;
  }
  process.stdout.write(`${'-'.repeat(48)}\n`);
  process.stdout.write(`  Weighted total:   ${(totalWeighted / totalWeight).toFixed(2)}/10\n`);

  process.stdout.write('\nMetrics\n');
  process.stdout.write(`${'-'.repeat(48)}\n`);
  for (const metric of schema.metrics) {
    const result = metricResults[metric.key];
    process.stdout.write(`  ${String(metric.key).padEnd(18)} ${result.value}\n`);
    process.stdout.write(`    ${result.explanation}\n`);
  }
}

export function cmdScore(filePath, config) {
  const schema = loadSchema();
  const text = readFileSync(filePath, 'utf8');
  const router = new LLMRouter();

  const criterionResults = {};
  for (const criterion of schema.criteria) {
    criterionResults[criterion.key] = scoreCriterion(router, criterion, text, config);
  }

  const metricResults = {};
  for (const metric of schema.metrics) {
    metricResults[metric.key] = analyzeMetric(router, metric, text, config);
  }

  printReport(schema, criterionResults, metricResults);
  return 0;
}
