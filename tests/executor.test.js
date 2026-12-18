import assert from 'node:assert/strict';
import { test } from 'node:test';

import { AllModelsFailedError, ModelCallError } from '../router/errors.js';
import { execute } from '../router/executor.js';
import { MockProvider } from '../router/mockProvider.js';

const modelsNamed = (...names) => names.map((name) => ({ name }));
const request = { systemPrompt: 'hello' };

test('returns the response of the first model when it succeeds', () => {
  const calledModels = [];
  const provider = {
    call(model) {
      calledModels.push(model.name);
      return { response: model.name, tokensConsumed: 1 };
    },
  };

  const result = execute(modelsNamed('a', 'b'), request, provider);

  assert.equal(result.response, 'a');
  assert.deepEqual(calledModels, ['a']);
});

test('falls back to the second model when the first fails', () => {
  const provider = new MockProvider({ failingModels: ['a'] });
  const result = execute(modelsNamed('a', 'b'), request, provider);
  assert.ok(result.response);
});

test('falls back through multiple failures until one succeeds', () => {
  const calledModels = [];
  const provider = {
    call(model) {
      calledModels.push(model.name);
      if (model.name !== 'c') throw new ModelCallError(model.name, 'down');
      return { response: 'from c', tokensConsumed: 1 };
    },
  };

  const result = execute(modelsNamed('a', 'b', 'c'), request, provider);

  assert.equal(result.response, 'from c');
  assert.deepEqual(calledModels, ['a', 'b', 'c']);
});

test('throws AllModelsFailedError with every error when all fail', () => {
  const provider = new MockProvider({ failingModels: ['a', 'b'] });

  assert.throws(
    () => execute(modelsNamed('a', 'b'), request, provider),
    (error) => {
      assert.ok(error instanceof AllModelsFailedError);
      assert.equal(error.errors.length, 2);
      return true;
    }
  );
});

test('a single failing model fails immediately without fallback', () => {
  const provider = new MockProvider({ failingModels: ['a'] });
  assert.throws(() => execute(modelsNamed('a'), request, provider), AllModelsFailedError);
});

test('unexpected errors are not swallowed', () => {
  const provider = {
    call() {
      throw new TypeError('bug');
    },
  };
  assert.throws(() => execute(modelsNamed('a', 'b'), request, provider), TypeError);
});
