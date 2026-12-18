import { InvalidRequestError, UnknownModelError } from './errors.js';
import { DEFAULT_PREFERENCE } from './preferences.js';
import { isValidPreference, rankModels } from './strategies.js';

function validateRequest({ systemPrompt, modelPreference }) {
  if (typeof systemPrompt !== 'string' || systemPrompt.trim() === '') {
    throw new InvalidRequestError('systemPrompt must be a non-empty string');
  }
  if (modelPreference !== undefined && !isValidPreference(modelPreference)) {
    throw new InvalidRequestError(`Invalid modelPreference '${modelPreference}'`);
  }
}

export function classify(request, models) {
  validateRequest(request);

  const { modelName, modelPreference = DEFAULT_PREFERENCE } = request;

  if (modelName) {
    const pinnedModel = models.find((model) => model.name === modelName);
    if (!pinnedModel) {
      throw new UnknownModelError(modelName);
    }
    return [pinnedModel];
  }

  return rankModels(models, modelPreference);
}
