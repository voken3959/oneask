// Public catalog. Safe to ship to the browser: no prompt text lives here.

export const EFFORTS = {
  quick: {
    id: 'quick',
    label: 'Quick',
    blurb: 'Fast, focused answers. Lighter on credits.',
    maxTokens: 3000,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    blurb: 'Strong answers without the long wait.',
    maxTokens: 5000,
  },
  max: {
    id: 'max',
    label: 'Max agents',
    blurb: 'Deepest reasoning and parallel work. Uses more credits.',
    maxTokens: 8000,
  },
};

export const DEFAULT_EFFORT = 'max';
export const DEFAULT_SKILLS = ['human', 'concise'];

export const DEFAULT_OUTPUT = 'answer';
export const OUTPUTS = [
  {
    id: 'answer',
    label: 'Written answer',
    icon: 'chat',
    description: 'A normal answer in clear words.',
  },
  {
    id: 'code',
    label: 'Code or script',
    icon: 'terminal',
    description: 'Ready-to-run code for the job.',
  },
  {
    id: 'videoscript',
    label: 'Video script',
    icon: 'clapper',
    description: 'Hook, scenes and lines to say on camera.',
  },
  {
    id: 'email',
    label: 'Email or message',
    icon: 'mail',
    description: 'A ready-to-send email or message.',
  },
  {
    id: 'post',
    label: 'Social post',
    icon: 'megaphone',
    description: 'A short post ready to publish.',
  },
  {
    id: 'plan',
    label: 'Plan or checklist',
    icon: 'list',
    description: 'Ordered steps or a checklist to follow.',
  },
  {
    id: 'table',
    label: 'Table',
    icon: 'table',
    description: 'The result laid out in a clear table.',
  },
  {
    id: 'json',
    label: 'JSON or data',
    icon: 'braces',
    description: 'Structured data for other tools.',
  },
  {
    id: 'document',
    label: 'Outline or document',
    icon: 'file',
    description: 'A structured document with headings.',
  },
];

// Where each AI maker's models are called directly, with that maker's own key.
export const PROVIDERS = {
  openai: {
    id: 'openai',
    name: 'OpenAI',
    keyLabel: 'OpenAI API key',
    keyHint: 'sk-...',
    keysUrl: 'https://platform.openai.com/api-keys',
    blurb: 'ChatGPT models, straight from OpenAI.',
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic',
    keyLabel: 'Anthropic API key',
    keyHint: 'sk-ant-...',
    keysUrl: 'https://console.anthropic.com/settings/keys',
    blurb: 'Claude models, straight from Anthropic.',
  },
  google: {
    id: 'google',
    name: 'Google Gemini',
    keyLabel: 'Gemini API key',
    keyHint: 'AIza...',
    keysUrl: 'https://aistudio.google.com/app/apikey',
    blurb: 'Gemini models, straight from Google AI Studio.',
  },
  xai: {
    id: 'xai',
    name: 'xAI',
    keyLabel: 'xAI API key',
    keyHint: 'xai-...',
    keysUrl: 'https://console.x.ai',
    blurb: 'Grok models, straight from xAI.',
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    keyLabel: 'DeepSeek API key',
    keyHint: 'sk-...',
    keysUrl: 'https://platform.deepseek.com/api_keys',
    blurb: 'DeepSeek models, straight from DeepSeek.',
  },
  perplexity: {
    id: 'perplexity',
    name: 'Perplexity',
    keyLabel: 'Perplexity API key',
    keyHint: 'pplx-...',
    keysUrl: 'https://www.perplexity.ai/settings/api',
    blurb: 'Sonar models, straight from Perplexity.',
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter',
    keyLabel: 'OpenRouter API key',
    keyHint: 'sk-or-...',
    keysUrl: 'https://openrouter.ai/keys',
    blurb: 'Optional: one key for other models.',
  },
};

export const PROVIDER_IDS = [
  'openai',
  'anthropic',
  'google',
  'xai',
  'deepseek',
  'perplexity',
  'openrouter',
];

export const SKILLS = [
  {
    id: 'human',
    label: 'Humanize',
    icon: 'heart',
    description: 'Write like a real person. Cut stock AI phrases.',
  },
  {
    id: 'concise',
    label: 'Be concise',
    icon: 'scissors',
    description: 'Lead with the answer. Keep it short.',
  },
  {
    id: 'simple',
    label: 'Use simple words',
    icon: 'chat',
    description: 'Swap hard words and jargon for plain words.',
  },
  {
    id: 'summary',
    label: 'Start with a summary',
    icon: 'zap',
    description: 'Open with a short answer in one or two lines.',
  },
  {
    id: 'examples',
    label: 'Use examples',
    icon: 'lightbulb',
    description: 'Add concrete examples and numbers.',
  },
  {
    id: 'steps',
    label: 'Give step-by-step',
    icon: 'steps',
    description: 'Break the answer into numbered steps in order.',
  },
  {
    id: 'bullets',
    label: 'Use bullet points',
    icon: 'bullets',
    description: 'List the key points as short bullets.',
  },
  {
    id: 'table',
    label: 'Compare in a table',
    icon: 'table',
    description: 'Put choices side by side in a simple table.',
  },
  {
    id: 'proscons',
    label: 'List pros and cons',
    icon: 'scale',
    description: 'Show the good and bad points of each option.',
  },
  {
    id: 'verdict',
    label: 'Take a side',
    icon: 'target',
    description: 'Pick the best option and say why.',
  },
  {
    id: 'action',
    label: 'Add next steps',
    icon: 'list',
    description: 'Finish with clear next steps or a short checklist.',
  },
  {
    id: 'risks',
    label: 'Flag risks',
    icon: 'warning',
    description: 'Name what could go wrong and how to reduce it.',
  },
  {
    id: 'numbers',
    label: 'Add numbers',
    icon: 'calculator',
    description: 'Add prices, dates, sizes or estimates where they help.',
  },
  {
    id: 'facts',
    label: 'Check the facts',
    icon: 'shield',
    description: 'Mark claims that are uncertain. Never invent sources.',
  },
  {
    id: 'rigorous',
    label: 'Explain reasoning',
    icon: 'badge',
    description: 'Name your assumptions and check the logic.',
  },
  {
    id: 'sources',
    label: 'Cite sources',
    icon: 'link',
    description: 'Use current sources and link the claims that need proof.',
  },
  {
    id: 'challenge',
    label: 'Challenge assumptions',
    icon: 'swords',
    description: 'Question weak points and say what you would change.',
  },
  {
    id: 'original',
    label: 'Be creative',
    icon: 'dice',
    description: 'Skip safe, generic ideas. Offer bold options and say why they could work.',
  },
  {
    id: 'friendly',
    label: 'Use a friendly tone',
    icon: 'smile',
    description: 'Sound warm and easy to talk to.',
  },
  {
    id: 'formal',
    label: 'Use a formal tone',
    icon: 'briefcase',
    description: 'Sound professional and polished.',
  },
];

// Display info for the listed makers. The prompt wording for each model lives on the server.
export const AI_LINEUP = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    maker: 'OpenAI',
    icon: 'orbit',
    color: '#0c7c5f',
    tint: '#dcefe7',
    role: 'structured problem-solver',
    tagline: 'Clear plans, tight structure and reliable all-round reasoning.',
    bestFor: 'Turning a messy ask into a clean, usable plan.',
    models: {
      quick: 'openai/gpt-6.2-sol',
      balanced: 'openai/gpt-6.2-sol',
      max: 'openai/gpt-6.3-astra',
    },
    modelLabels: {
      quick: 'GPT-6.2 Sol',
      balanced: 'GPT-6.2 Sol',
      max: 'GPT-6.3 Astra',
    },
  },
  {
    id: 'claude',
    name: 'Claude',
    maker: 'Anthropic',
    icon: 'burst',
    color: '#c6552f',
    tint: '#f7e2d7',
    role: 'thoughtful writer and analyst',
    tagline: 'Nuanced thinking, careful writing and a strong point of view.',
    bestFor: 'Anything where tone, judgment and nuance matter.',
    models: {
      quick: 'anthropic/claude-sonnet-5.6',
      balanced: 'anthropic/claude-opus-5.6',
      max: 'anthropic/claude-opus-5.6',
    },
    modelLabels: {
      quick: 'Claude Sonnet 5.6',
      balanced: 'Claude Opus 5.6',
      max: 'Claude Opus 5.6',
    },
  },
  {
    id: 'gemini',
    name: 'Gemini',
    maker: 'Google',
    icon: 'sparkles',
    color: '#2458c6',
    tint: '#dfe8fb',
    role: 'thorough researcher and planner',
    tagline: 'Broad knowledge, careful planning and lots of context held at once.',
    bestFor: 'Big briefs, research sweeps and multi-part plans.',
    models: {
      quick: 'google/gemini-4-neon',
      balanced: 'google/gemini-4-carbon',
      max: 'google/gemini-4-argon',
    },
    modelLabels: {
      quick: 'Gemini 4 Neon',
      balanced: 'Gemini 4 Carbon',
      max: 'Gemini 4 Argon',
    },
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    maker: 'Perplexity',
    icon: 'search',
    color: '#0a7c86',
    tint: '#d9eff1',
    role: 'evidence-first researcher',
    tagline: 'Answers tied to fresh sources you can actually check.',
    bestFor: 'Facts, comparisons, prices and anything that needs citations.',
    models: {
      quick: 'perplexity/sonar',
      balanced: 'perplexity/sonar-pro',
      max: 'perplexity/sonar-pro-search',
    },
    modelLabels: {
      quick: 'Sonar',
      balanced: 'Sonar Pro',
      max: 'Sonar Pro Search',
    },
  },
  {
    id: 'grok',
    name: 'Grok',
    maker: 'xAI',
    icon: 'slash',
    color: '#25221e',
    tint: '#e7e3da',
    role: 'direct, sceptical analyst',
    tagline: 'Straight talk, a contrarian eye and very little corporate polish.',
    bestFor: 'Stress-testing an idea and hearing the blunt version.',
    models: {
      quick: 'x-ai/grok-4.7',
      balanced: 'x-ai/grok-4.7',
      max: 'x-ai/grok-4.7',
    },
    modelLabels: {
      quick: 'Grok 4.7',
      balanced: 'Grok 4.7',
      max: 'Grok 4.7',
    },
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    maker: 'DeepSeek',
    icon: 'waves',
    color: '#3a45b8',
    tint: '#e2e4f8',
    role: 'careful technical and analytical thinker',
    tagline: 'Patient reasoning for logic, numbers and code.',
    bestFor: 'Math, technical trade-offs and step-by-step logic.',
    models: {
      quick: 'deepseek/deepseek-v4.1-flash-1214',
      balanced: 'deepseek/deepseek-v4-pro',
      max: 'deepseek/deepseek-v4-pro',
    },
    modelLabels: {
      quick: 'DeepSeek V4.1 Flash',
      balanced: 'DeepSeek V4 Pro',
      max: 'DeepSeek V4 Pro',
    },
  },
];

// Used when the user pastes a model ID from an OpenRouter maker outside the lineup.
export const CUSTOM_AI = {
  id: 'custom',
  name: 'Custom model',
  maker: 'OpenRouter',
  icon: 'orbit',
  color: '#5b5348',
  tint: '#ece6db',
  role: 'careful all-round analyst',
  tagline: 'Any other model from the OpenRouter catalogue.',
  bestFor: 'When the model you want is not on the short list.',
  models: {},
  modelLabels: {},
};

export const AI_FAMILIES = [...AI_LINEUP, CUSTOM_AI];

// Model ID prefix → the AI maker's own API that runs it.
const PROVIDER_BY_PREFIX = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google',
  'x-ai': 'xai',
  deepseek: 'deepseek',
  perplexity: 'perplexity',
};

// Every model a user can pick. One pick = one model per ask.
function buildModelOptions() {
  const seen = new Set();
  const options = [];
  for (const ai of AI_LINEUP) {
    for (const tier of ['quick', 'balanced', 'max']) {
      const id = ai.models[tier];
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const prefix = id.split('/')[0].toLowerCase();
      const provider = PROVIDER_BY_PREFIX[prefix] || 'openrouter';
      options.push({ id, label: ai.modelLabels[tier], maker: ai.maker, aiId: ai.id, provider });
    }
  }
  return options;
}

export const MODEL_OPTIONS = buildModelOptions();
export const DEFAULT_MODEL = MODEL_OPTIONS[0]?.id || '';

const PROVIDER_FAMILY = {
  openai: 'chatgpt',
  anthropic: 'claude',
  google: 'gemini',
  perplexity: 'perplexity',
  'x-ai': 'grok',
  deepseek: 'deepseek',
};

function prettyModelName(id) {
  const tail = String(id || '').split('/').slice(1).join('/').replace(/:.*$/, '');
  if (!tail) return 'Custom model';
  return tail
    .replace(/[-_]+/g, ' ')
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
    .slice(0, 48);
}

export function resolveModel({ model, aiId } = {}) {
  const id = String(model || '').trim();
  const option = MODEL_OPTIONS.find((item) => item.id === id);
  const prefix = id.split('/')[0].toLowerCase();
  let ai = AI_FAMILIES.find((item) => item.id === (aiId || option?.aiId));
  if (!ai) {
    ai = AI_FAMILIES.find((item) => item.id === PROVIDER_FAMILY[prefix]) || CUSTOM_AI;
  }
  const provider = option?.provider || PROVIDER_BY_PREFIX[prefix] || 'openrouter';
  const modelLabel = option?.label || prettyModelName(id);
  const providerModel =
    provider === 'openrouter' ? id : id.includes('/') ? id.slice(id.indexOf('/') + 1) : id;
  return { model: id, ai, modelLabel, provider, providerModel };
}

// Safe summary for the UI: what the user asked, which model and skills, and nothing else.
export function describeAsk(
  request,
  {
    model,
    aiId,
    effort = DEFAULT_EFFORT,
    skills = DEFAULT_SKILLS,
    output = DEFAULT_OUTPUT,
  } = {},
) {
  const original = String(request || '').trim();
  const effortId = EFFORTS[effort] ? effort : DEFAULT_EFFORT;
  const valid = new Set(SKILLS.map((skill) => skill.id));
  const activeSkills = [...new Set((Array.isArray(skills) ? skills : []).filter((id) => valid.has(id)))];
  const validOutputs = new Set(OUTPUTS.map((item) => item.id));
  const outputId = validOutputs.has(output) ? output : DEFAULT_OUTPUT;
  const resolved = resolveModel({ model, aiId });

  return {
    aiId: resolved.ai.id,
    name: resolved.ai.name,
    maker: resolved.ai.maker,
    model: resolved.model,
    modelLabel: resolved.modelLabel,
    provider: resolved.provider,
    providerModel: resolved.providerModel,
    original,
    effort: effortId,
    skills: activeSkills,
    output: outputId,
  };
}
