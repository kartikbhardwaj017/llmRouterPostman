import { AllModelsFailedError, ModelCallError } from './errors.js';

export function execute(models, request, provider) {
  const errors = [];

  for (const model of models) {
    try {
      return provider.call(model, request);
    } catch (error) {
      if (!(error instanceof ModelCallError)) {
        throw error;
      }
      errors.push(error);
    }
  }

  throw new AllModelsFailedError(errors);
}
