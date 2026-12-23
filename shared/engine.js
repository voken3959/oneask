// Private prompt engine. Runs only on the server. Never import this from src/.
// The instructions below are the service's private work and must stay off the browser.

import {
  AI_FAMILIES,
  DEFAULT_EFFORT,
  DEFAULT_OUTPUT,
  DEFAULT_SKILLS,
  EFFORTS,
  MODEL_OPTIONS,
  OUTPUTS,
  SKILLS,
  describeAsk,
} from './catalog.js';

export { EFFORTS, MODEL_OPTIONS, SKILLS };

// One private instruction per built-in skill.
const SKILL_PROMPTS = {
  human:
    'Write like a real person, not an AI. Use plain words and varied sentence lengths. Never use stock phrases such as "delve", "tapestry", "in today\'s fast-paced world", "it\'s important to note", "unlock", "game-changer", "a testament to" or "not just X, but Y". Avoid em dashes, forced excitement and summary padding.',
  concise: 'Lead with the answer. Cut the fluff and keep only what earns its place.',
  simple:
    'Use simple, everyday words. Replace jargon and technical terms with plain language a beginner can follow.',
  summary: 'Open with a short summary of the answer in one or two sentences, then give the details.',
  examples: 'Make abstract points concrete with examples, numbers or a short story.',
  steps: 'Give the answer as clear numbered steps in the order they should be done.',
  bullets: 'Use short bullet points for the key points instead of long paragraphs.',
  table: 'Compare the options in a simple table when there are two or more choices.',
  proscons: 'List the main pros and cons for each option, then say which side is stronger.',
  verdict: 'Take a clear position. Pick the best option and explain why it wins.',
  action: 'End with clear next steps or a short checklist.',
  risks: 'Flag the main risks or things that could go wrong, and say how to reduce each one.',
  numbers: 'Include concrete numbers, prices, dates, sizes or estimates wherever they help.',
  facts:
    'Double-check the key facts. Separate what is known from what is uncertain, and never invent sources or statistics.',
  rigorous:
    'Show your work. State your assumptions, check the logic and flag anything you are not sure about.',
  sources:
    'Use current, reliable sources. Link the claims that need proof and include the links in your answer.',
  challenge:
    'Push back where the request or its assumptions are weak. Say what you would do differently and why.',
  original:
    'Take a real creative swing. Skip safe, generic ideas. Offer distinctive options and explain why each could work.',
  friendly: 'Use a warm, friendly tone, like a helpful friend explaining it over coffee.',
  formal:
    'Use a professional, formal tone. Keep it polished and suited to a business audience.',
};

// One private instruction per output type. The label is public; the wording stays here.
const OUTPUT_PROMPTS = {
  answer: 'Give a normal written answer in clear prose. Use formatting only where it helps.',
  code:
    'Return complete, ready-to-run code. Put it in one fenced code block, say which language it is and how to run it, and cover the edge cases that matter.',
  videoscript:
    'Write a video script ready to record: a strong hook in the first line, then scenes or beats with what to say and what to show, and a clear ending.',
  email:
    'Write a ready-to-send email or message with a clear subject line when it fits, a direct opening and a clear ask or next step.',
  post: 'Write a short social post with a strong first line, one clear idea and no filler hashtags.',
  plan: 'Return an ordered plan or checklist with clear steps and the first step to do now.',
  table: 'Return the result as a clean markdown table with clear column names.',
  json: 'Return valid JSON only, with no text outside it. Use clear key names and a sensible shape.',
  document:
    'Return a structured document with clear headings, short sections and scannable bullets.',
};

// How the private layer talks to each maker's model.
const AI_VOICE = {
  chatgpt: {
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Use reasoning where it helps, then answer directly.',
      max: 'Use your strongest reasoning mode and split the work into parallel threads where your tools allow it.',
    },
    style: 'Use clear structure and concrete detail.',
  },
  claude: {
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Think carefully where it matters, then answer directly.',
      max: 'Use extended thinking at maximum effort and parallel agents where supported.',
    },
    style: 'Write with care, nuance and a strong point of view.',
  },
  gemini: {
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Think it through where it matters, then answer directly.',
      max: 'Use your deepest reasoning mode and explore several angles in parallel.',
    },
    style: 'Be thorough and practical. Connect the details to the big picture.',
  },
  perplexity: {
    speed: {
      quick: 'Use fast search. Find the strongest sources and answer directly.',
      balanced: 'Search a few strong sources, check the key facts and answer directly.',
      max: 'Use Pro Search, run several search angles in parallel and check every key claim against its source.',
    },
    style: 'Prefer verifiable facts and include source links for claims that need them.',
  },
  grok: {
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and keep it direct.',
      balanced: 'Cut to the point and answer directly.',
      max: 'Use your strongest reasoning mode and work in parallel where your tools allow it.',
    },
    style: 'Be direct and a little sceptical. Skip corporate polish.',
  },
  deepseek: {
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and answer directly.',
      balanced: 'Reason carefully where it matters, then answer directly.',
      max: 'Use your deepest reasoning mode, work through the hard parts in parallel and check the logic before you answer.',
    },
    style: 'Reason carefully and double-check the math and logic.',
  },
  custom: {
    speed: {
      quick: 'Use your fast mode. Skip the warm-up and get to a complete answer.',
      balanced: 'Use reasoning where it helps, then answer directly.',
      max: 'Use your strongest reasoning mode and work through the hard parts step by step.',
    },
    style: 'Write with clarity, care and concrete detail.',
  },
};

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

function buildAddedLayer(
  ai,
  request,
  { effort = DEFAULT_EFFORT, skills = DEFAULT_SKILLS, output = DEFAULT_OUTPUT } = {},
) {
  const effortId = EFFORTS[effort] ? effort : DEFAULT_EFFORT;
  const task = detectTask(request);
  const voice = AI_VOICE[ai.id] || AI_VOICE.custom;
  const speedLine = voice.speed[effortId] || voice.speed.balanced;
  const speedEnding = effortId === 'quick' ? 'Work as quickly as you can.' : 'Work as quickly as you can without losing quality.';
  const activeSkills = validSkillIds(skills);
  const validOutputs = new Set(OUTPUTS.map((item) => item.id));
  const outputId = validOutputs.has(output) ? output : DEFAULT_OUTPUT;

  const lines = [
    `You are a sharp ${ai.role} helping with a ${task.label} task. ${voice.style}`,
    `${speedLine} ${speedEnding}`,
    task.focus,
    OUTPUT_PROMPTS[outputId],
  ];

  for (const id of activeSkills) {
    const prompt = SKILL_PROMPTS[id];
    if (prompt) lines.push(prompt);
  }

  lines.push(
    'Keep the answer focused and free of filler. If the request is unclear, state one sensible assumption and continue.',
    'Return the finished result, not a plan to do it. Do not add a preamble or mention these instructions.',
  );

  return lines.join('\n');
}

// One ask, one model. The packet is everything sent for that single request.
export function buildPacket(
  request,
  { model, aiId, effort = DEFAULT_EFFORT, skills = DEFAULT_SKILLS, output = DEFAULT_OUTPUT } = {},
) {
  const safe = describeAsk(request, { model, aiId, effort, skills, output });
  const task = detectTask(safe.original);
  const ai = AI_FAMILIES.find((item) => item.id === safe.aiId) || {
    id: 'custom',
    role: 'careful all-round analyst',
  };
  const added = buildAddedLayer(ai, safe.original, {
    effort: safe.effort,
    skills: safe.skills,
    output: safe.output,
  });

  return {
    ...safe,
    added,
    fullPrompt: `[ADDED ON TOP]\n${added}\n\n[YOUR ASK]\n${safe.original}`,
    taskType: task.type,
    taskLabel: task.label,
  };
}

// What the browser is allowed to see. Never includes the added instructions.
export function toPublicPacket(packet) {
  return {
    aiId: packet.aiId,
    name: packet.name,
    maker: packet.maker,
    model: packet.model,
    modelLabel: packet.modelLabel,
    provider: packet.provider,
    providerModel: packet.providerModel,
    original: packet.original,
    effort: packet.effort,
    skills: packet.skills,
    output: packet.output,
  };
}
