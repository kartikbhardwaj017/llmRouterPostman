import { ModelPreference } from './preferences.js';

const comparators = {
  [ModelPreference.FASTEST]: (a, b) => a.avgResponseTime - b.avgResponseTime,
  [ModelPreference.CHEAPEST]: (a, b) => a.avgCostPerToken - b.avgCostPerToken,
  [ModelPreference.SMARTEST]: (a, b) => b.reasoningLevel - a.reasoningLevel,
};

export function isValidPreference(preference) {
  return Object.hasOwn(comparators, preference);
}

export function rankModels(models, preference) {
  return [...models].sort(comparators[preference]);
}
