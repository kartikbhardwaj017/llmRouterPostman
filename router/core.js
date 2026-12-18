import { classify } from './classifier.js';
import { execute } from './executor.js';
import { defaultModels } from './models.js';
import { MockProvider } from './mockProvider.js';

export class LLMRouter {
  constructor({ models = defaultModels, provider = new MockProvider() } = {}) {
    this.models = models;
    this.provider = provider;
  }

  request(options = {}) {
    const rankedModels = classify(options, this.models);
    return execute(rankedModels, options, this.provider);
  }
}
