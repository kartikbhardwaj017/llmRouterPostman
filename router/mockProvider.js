import { ModelCallError } from './errors.js';

const CANNED_RESPONSES = {
  score: {
    response: JSON.stringify({
      score: 7,
      reasoning: 'The text is mostly clear, with a few areas that could be tightened.',
    }),
    tokensConsumed: 42,
  },
  metric: {
    response: JSON.stringify({
      value: 'general audience',
      explanation: 'The vocabulary and sentence structure are accessible to most readers.',
    }),
    tokensConsumed: 38,
  },
  text: {
    response: 'Mocked response: the text reads well overall, with minor suggestions for improvement.',
    tokensConsumed: 25,
  },
};

function pickCannedResponse(systemPrompt) {
  if (systemPrompt.includes('"score"')) return CANNED_RESPONSES.score;
  if (systemPrompt.includes('"value"')) return CANNED_RESPONSES.metric;
  return CANNED_RESPONSES.text;
}

export class MockProvider {
  constructor({ failingModels = [] } = {}) {
    this.failingModels = new Set(failingModels);
  }

  call(model, request) {
    if (this.failingModels.has(model.name)) {
      throw new ModelCallError(model.name, 'simulated failure');
    }
    return { ...pickCannedResponse(request.systemPrompt) };
  }
}
