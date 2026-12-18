import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  AllModelsFailedError,
  LLMRouter,
  MockProvider,
  ModelPreference,
  UnknownModelError,
} from '../router/index.js';

test('returns response and tokensConsumed', () => {
  const router = new LLMRouter();
  const result = router.request({ systemPrompt: 'hello' });
  assert.equal(typeof result.response, 'string');
  assert.equal(typeof result.tokensConsumed, 'number');
});

test('returns parseable JSON for a score prompt', () => {
  const router = new LLMRouter();
  const result = router.request({
    systemPrompt: 'Respond with JSON: {"score": <int>, "reasoning": <text>}.',
  });
  const parsed = JSON.parse(result.response);
  assert.equal(typeof parsed.score, 'number');
  assert.equal(typeof parsed.reasoning, 'string');
});

test('returns parseable JSON for a metric prompt', () => {
  const router = new LLMRouter();
  const result = router.request({
    systemPrompt: 'Respond with JSON: {"value": <string>, "explanation": <text>}.',
  });
  const parsed = JSON.parse(result.response);
  assert.equal(typeof parsed.value, 'string');
  assert.equal(typeof parsed.explanation, 'string');
});

test('falls back to the next cheapest model when the cheapest fails', () => {
  const calledModels = [];
  const provider = {
    call(model) {
      calledModels.push(model.name);
      return new MockProvider({ failingModels: ['thrifty-3'] }).call(model, {
        systemPrompt: 'hello',
      });
    },
  };
  const router = new LLMRouter({ provider });

  router.request({ systemPrompt: 'hello' });

  assert.deepEqual(calledModels, ['thrifty-3', 'swift-1']);
});

test('uses the smartest model first for SMARTEST preference', () => {
  const calledModels = [];
  const provider = {
    call(model) {
      calledModels.push(model.name);
      return { response: 'ok', tokensConsumed: 1 };
    },
  };
  const router = new LLMRouter({ provider });

  router.request({ systemPrompt: 'hello', modelPreference: ModelPreference.SMARTEST });

  assert.deepEqual(calledModels, ['genius-4']);
});

test('pinned model that fails throws immediately without fallback', () => {
  const router = new LLMRouter({ provider: new MockProvider({ failingModels: ['genius-4'] }) });
  assert.throws(
    () => router.request({ systemPrompt: 'hello', modelName: 'genius-4' }),
    AllModelsFailedError
  );
});

test('unknown pinned model throws UnknownModelError', () => {
  const router = new LLMRouter();
  assert.throws(
    () => router.request({ systemPrompt: 'hello', modelName: 'nope' }),
    UnknownModelError
  );
});

test('all models failing throws AllModelsFailedError', () => {
  const failingModels = ['swift-1', 'steady-2', 'thrifty-3', 'genius-4'];
  const router = new LLMRouter({ provider: new MockProvider({ failingModels }) });
  assert.throws(() => router.request({ systemPrompt: 'hello' }), AllModelsFailedError);
});
