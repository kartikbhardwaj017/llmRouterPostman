import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defaultModels } from '../router/models.js';
import { ModelPreference } from '../router/preferences.js';
import { rankModels } from '../router/strategies.js';

const names = (models) => models.map((model) => model.name);

test('FASTEST ranks by lowest response time', () => {
  const ranked = rankModels(defaultModels, ModelPreference.FASTEST);
  assert.deepEqual(names(ranked), ['swift-1', 'steady-2', 'thrifty-3', 'genius-4']);
});

test('CHEAPEST ranks by lowest cost per token', () => {
  const ranked = rankModels(defaultModels, ModelPreference.CHEAPEST);
  assert.deepEqual(names(ranked), ['thrifty-3', 'swift-1', 'steady-2', 'genius-4']);
});

test('SMARTEST ranks by highest reasoning level', () => {
  const ranked = rankModels(defaultModels, ModelPreference.SMARTEST);
  assert.deepEqual(names(ranked), ['genius-4', 'thrifty-3', 'steady-2', 'swift-1']);
});

test('ranking does not mutate the input list', () => {
  const input = [...defaultModels];
  rankModels(input, ModelPreference.SMARTEST);
  assert.deepEqual(names(input), names(defaultModels));
});
