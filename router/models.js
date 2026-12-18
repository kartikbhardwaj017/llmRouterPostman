export const defaultModels = Object.freeze([
  {
    name: 'swift-1',
    url: 'https://mock.llm.local/swift-1',
    avgResponseTime: 150,
    avgCostPerToken: 0.001,
    reasoningLevel: 1,
    apiKeys: ['SWIFT_API_KEY'],
  },
  {
    name: 'steady-2',
    url: 'https://mock.llm.local/steady-2',
    avgResponseTime: 300,
    avgCostPerToken: 0.002,
    reasoningLevel: 2,
    apiKeys: ['STEADY_API_KEY'],
  },
  {
    name: 'thrifty-3',
    url: 'https://mock.llm.local/thrifty-3',
    avgResponseTime: 900,
    avgCostPerToken: 0.0005,
    reasoningLevel: 3,
    apiKeys: ['THRIFTY_API_KEY'],
  },
  {
    name: 'genius-4',
    url: 'https://mock.llm.local/genius-4',
    avgResponseTime: 1500,
    avgCostPerToken: 0.01,
    reasoningLevel: 4,
    apiKeys: ['GENIUS_API_KEY_PRIMARY', 'GENIUS_API_KEY_SECONDARY'],
  },
]);
