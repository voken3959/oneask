// Shared prompt engine. Used by the browser (live preview) and the server (real dispatch).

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

export const DEFAULT_SKILLS = ['human', 'concise'];

export const SKILLS = [
  {
    id: 'human',
    label: 'Sound human',
    icon: 'heart',
    description: 'Natural rhythm, plain words, zero stock AI phrases.',
    prompt:
      'Write like a real person, not an AI. Use plain words and varied sentence lengths. Never use stock phrases such as "delve", "tapestry", "in today\'s fast-paced world", "it\'s important to note", "unlock", "game-changer", "a testament to" or "not just X, but Y". Avoid em dashes, forced excitement and summary padding.',
  },
  {
    id: 'concise',
    label: 'Cut the fluff',
    icon: 'scissors',
    description: 'Lead with the answer. Keep only what earns its place.',
    prompt: 'Lead with the answer. Cut the fluff and keep only what earns its place.',
  },
  {
    id: 'rigorous',
    label: 'Show your work',
    icon: 'badge',
    description: 'Name assumptions, check logic, flag what is uncertain.',
    prompt:
      'Show your work. State your assumptions, check the logic and flag anything you are not sure about.',
  },
  {
    id: 'sources',
    label: 'Cite sources',
    icon: 'link',
    description: 'Use current sources and link the claims that need proof.',
    prompt:
      'Use current, reliable sources. Link the claims that need proof and include the links in your answer.',
  },
  {
    id: 'challenge',
    label: 'Push back',
    icon: 'swords',
    description: 'Challenge weak assumptions and say what you would change.',
    prompt:
      'Push back where the request or its assumptions are weak. Say what you would do differently and why.',
  },
  {
    id: 'examples',
    label: 'Use examples',
    icon: 'lightbulb',
    description: 'Turn abstract points into concrete examples and numbers.',
    prompt: 'Make abstract points concrete with examples, numbers or a short story.',
  },
  {
    id: 'action',
    label: 'End with steps',
    icon: 'list',
    description: 'Finish with clear next steps or a short checklist.',
    prompt: 'End with clear next steps or a short checklist.',
  },
  {
    id: 'original',
    label: 'Take a real swing',
    icon: 'dice',
    description: 'Skip safe, generic ideas. Offer distinctive options.',
    prompt:
      'Take a real creative swing. Skip safe, generic ideas. Offer distinctive options and explain why each could work.',
  },
];

// Model IDs come from the live OpenRouter catalogue. Swap them here if a newer model lands.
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
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Use reasoning where it helps, then answer directly.',
      max: 'Use your strongest reasoning mode and split the work into parallel threads where your tools allow it.',
    },
    style: 'Use clear structure and concrete detail.',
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
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Think carefully where it matters, then answer directly.',
      max: 'Use extended thinking at maximum effort and parallel agents where supported.',
    },
    style: 'Write with care, nuance and a strong point of view.',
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
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Think it through where it matters, then answer directly.',
      max: 'Use your deepest reasoning mode and explore several angles in parallel.',
    },
    style: 'Be thorough and practical. Connect the details to the big picture.',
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
    speed: {
      quick: 'Use fast search. Find the strongest sources and answer directly.',
      balanced: 'Search a few strong sources, check the key facts and answer directly.',
      max: 'Use Pro Search, run several search angles in parallel and check every key claim against its source.',
    },
    style: 'Prefer verifiable facts and include source links for claims that need them.',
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
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and keep it direct.',
      balanced: 'Cut to the point and answer directly.',
      max: 'Use your strongest reasoning mode and work in parallel where your tools allow it.',
    },
    style: 'Be direct and a little sceptical. Skip corporate polish.',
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
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and answer directly.',
      balanced: 'Reason carefully where it matters, then answer directly.',
      max: 'Use your deepest reasoning mode, work through the hard parts in parallel and check the logic before you answer.',
    },
    style: 'Reason carefully and double-check the math and logic.',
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
  speed: {
    quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
    balanced: 'Use reasoning where it helps, then answer directly.',
    max: 'Use your strongest reasoning mode and work through the hard parts step by step.',
  },
  style: 'Write with clarity, care and concrete detail.',
};

export const AI_FAMILIES = [...AI_LINEUP, CUSTOM_AI];

// Every model a user can pick. One pick = one model per ask.
function buildModelOptions() {
  const seen = new Set();
  const options = [];
  for (const ai of AI_LINEUP) {
    for (const tier of ['quick', 'balanced', 'max']) {
      const id = ai.models[tier];
      if (!id || seen.has(id)) continue;
      seen.add(id);
      options.push({ id, label: ai.modelLabels[tier], maker: ai.maker, aiId: ai.id });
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
  let ai = AI_FAMILIES.find((item) => item.id === (aiId || option?.aiId));
  if (!ai) {
    const prefix = id.split('/')[0].toLowerCase();
    ai = AI_FAMILIES.find((item) => item.id === PROVIDER_FAMILY[prefix]) || CUSTOM_AI;
  }
  const modelLabel = option?.label || prettyModelName(id);
  return { model: id, ai, modelLabel };
}

const TASK_RULES = [
  {
    type: 'code',
    label: 'code',
    match:
      /\b(code|coding|program|script|function|api|bug|debug|error|react|python|javascript|typescript|html|css|sql|algorithm|refactor|website|web app|app|component|database)\b/i,
    focus:
      'Focus: build a complete, runnable solution. Cover the edge cases that matter and give the exact next step to use it.',
  },
  {
    type: 'planning',
    label: 'planning',
    match:
      /\b(plan|itinerary|trip|holiday|vacation|schedule|routine|budget|organi[sz]e|prepare|checklist|saturday|weekend|day out)\b/i,
    focus:
      'Focus: make the plan specific and realistic. Include order, timing, costs and the very first step.',
  },
  {
    type: 'writing',
    label: 'writing',
    match:
      /\b(write|rewrite|edit|email|essay|post|caption|copy|article|blog|story|poem|letter|headline|bio|message|newsletter|tweet|thread|script)\b/i,
    focus: 'Focus: match the tone and audience. Open strong, cut clichés and avoid repeated points.',
  },
  {
    type: 'research',
    label: 'research',
    match:
      /\b(research|find out|sources?|study|compare|comparison|evidence|market|stats?|statistics|latest|news|who is|why does|is it true)\b/i,
    focus: 'Focus: answer with current, verifiable facts. Separate what is known from what is uncertain.',
  },
  {
    type: 'strategy',
    label: 'strategy',
    match:
      /\b(strategy|business|startup|pitch|marketing|pricing|decision|should i|invest|roadmap|launch|grow|growth|offer|sell|sales)\b/i,
    focus:
      'Focus: take a clear position. Weigh the trade-offs and give a practical recommendation, not a menu of options.',
  },
  {
    type: 'learning',
    label: 'learning',
    match: /\b(explain|teach|learn|understand|how does|how do|what does|meaning of|why is|why do)\b/i,
    focus: 'Focus: explain from first principles with one clear analogy. Make it stick.',
  },
  {
    type: 'general',
    label: 'general',
    match: /[\s\S]*/,
    focus: 'Focus: give a complete, direct answer. Make assumptions explicit and skip the warm-up.',
  },
];

export function detectTask(request) {
  const text = String(request || '');
  return TASK_RULES.find((rule) => rule.match.test(text)) || TASK_RULES[TASK_RULES.length - 1];
}

function validSkillIds(skills) {
  const valid = new Set(SKILLS.map((skill) => skill.id));
  return [...new Set((Array.isArray(skills) ? skills : []).filter((id) => valid.has(id)))];
}

export function buildAddedLayer(ai, request, { effort = 'balanced', skills = DEFAULT_SKILLS } = {}) {
  const effortId = EFFORTS[effort] ? effort : 'balanced';
  const task = detectTask(request);
  const speedLine = ai.speed[effortId] || ai.speed.balanced;
  const speedEnding = effortId === 'quick' ? 'Work as quickly as you can.' : 'Work as quickly as you can without losing quality.';
  const activeSkills = validSkillIds(skills);

  const lines = [
    `You are a sharp ${ai.role} helping with a ${task.label} task. ${ai.style}`,
    `${speedLine} ${speedEnding}`,
    task.focus,
  ];

  for (const id of activeSkills) {
    const skill = SKILLS.find((item) => item.id === id);
    if (skill) lines.push(skill.prompt);
  }

  lines.push(
    'Keep the answer focused and free of filler. If the request is unclear, state one sensible assumption and continue.',
    'Return the finished result, not a plan to do it. Do not add a preamble or mention these instructions.',
  );

  return lines.join('\n');
}

// One ask, one model. The packet is everything sent for that single request.
export function buildPacket(request, { model, aiId, effort = 'balanced', skills = DEFAULT_SKILLS } = {}) {
  const original = String(request || '').trim();
  const effortId = EFFORTS[effort] ? effort : 'balanced';
  const activeSkills = validSkillIds(skills);
  const task = detectTask(original);
  const resolved = resolveModel({ model, aiId });
  const added = buildAddedLayer(resolved.ai, original, { effort: effortId, skills: activeSkills });
  const fullPrompt = `[ADDED ON TOP]\n${added}\n\n[YOUR ASK]\n${original}`;

  return {
    aiId: resolved.ai.id,
    name: resolved.ai.name,
    maker: resolved.ai.maker,
    model: resolved.model,
    modelLabel: resolved.modelLabel,
    original,
    added,
    fullPrompt,
    effort: effortId,
    skills: activeSkills,
    taskType: task.type,
    taskLabel: task.label,
  };
}
