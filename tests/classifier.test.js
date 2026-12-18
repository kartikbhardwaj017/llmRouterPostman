import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classify } from '../router/classifier.js';
import { InvalidRequestError, UnknownModelError } from '../router/errors.js';
import { defaultModels } from '../router/models.js';
import { ModelPreference } from '../router/preferences.js';

const names = (models) => models.map((model) => model.name);

test('defaults to cheapest first when no preference is given', () => {
  const result = classify({ systemPrompt: 'hello' }, defaultModels);
  assert.deepEqual(names(result), ['thrifty-3', 'swift-1', 'steady-2', 'genius-4']);
});

test('uses the requested preference', () => {
  const result = classify(
    { systemPrompt: 'hello', modelPreference: ModelPreference.FASTEST },
    defaultModels
  );
  assert.equal(result[0].name, 'swift-1');
});

test('pinned model returns only that model', () => {
  const result = classify({ systemPrompt: 'hello', modelName: 'genius-4' }, defaultModels);
  assert.deepEqual(names(result), ['genius-4']);
});

test('unknown model name throws UnknownModelError', () => {
  assert.throws(
    () => classify({ systemPrompt: 'hello', modelName: 'missing' }, defaultModels),
    UnknownModelError
  );
});

test('missing system prompt throws InvalidRequestError', () => {
  assert.throws(() => classify({}, defaultModels), InvalidRequestError);
});

test('blank system prompt throws InvalidRequestError', () => {
  assert.throws(() => classify({ systemPrompt: '   ' }, defaultModels), InvalidRequestError);
});

test('invalid preference throws InvalidRequestError', () => {
  assert.throws(
    () => classify({ systemPrompt: 'hello', modelPreference: 'LUCKIEST' }, defaultModels),
    InvalidRequestError
  );
});
