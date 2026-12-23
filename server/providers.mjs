// Direct AI provider streaming. Runs only on the server.
// One adaptor per AI maker: OpenAI-compatible chat completions, Anthropic Messages, Google Gemini.

const PROVIDER_ENV = {
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  google: 'GEMINI_API_KEY',
  xai: 'XAI_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  perplexity: 'PERPLEXITY_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
};

export function getServerKey(provider) {
  const name = PROVIDER_ENV[provider];
  return name ? String(process.env[name] || '').trim() : '';
}

export function serverKeys() {
  const keys = {};
  for (const provider of Object.keys(PROVIDER_ENV)) {
    keys[provider] = Boolean(getServerKey(provider));
  }
  return keys;
}

export class UpstreamError extends Error {
  constructor(status, info) {
    const detail = normalizeError(info);
    super(detail.message || 'The model provider returned an error.');
    this.name = 'UpstreamError';
    this.status = Number(status) || 0;
    this.info = detail;
  }
}

function normalizeError(info) {
  if (!info) return { message: 'The model provider returned an error.' };
  if (typeof info === 'string') return { message: info };
  return {
    message: String(info.message || info.code || info.type || 'The model provider returned an error.'),
    code: info.code,
    type: info.type,
  };
}

function envUrl(name, fallback) {
  const value = String(process.env[name] || '').trim();
  return value || fallback;
}

function buildRequest(provider, { apiKey, providerModel, system, user, maxTokens }) {
  if (provider === 'anthropic') {
    return {
      url: envUrl('ANTHROPIC_API_URL', 'https://api.anthropic.com/v1/messages'),
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: {
        model: providerModel,
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: user }],
        stream: true,
      },
    };
  }

  if (provider === 'google') {
    const base = envUrl(
      'GEMINI_API_URL',
      'https://generativelanguage.googleapis.com/v1beta/models',
    ).replace(/\/+$/, '');
    return {
      url: `${base}/${encodeURIComponent(providerModel)}:streamGenerateContent?alt=sse`,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: {
        system_instruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { maxOutputTokens: maxTokens },
      },
    };
  }

  const compatible = {
    openai: { env: 'OPENAI_API_URL', fallback: 'https://api.openai.com/v1/chat/completions' },
    xai: { env: 'XAI_API_URL', fallback: 'https://api.x.ai/v1/chat/completions' },
    deepseek: { env: 'DEEPSEEK_API_URL', fallback: 'https://api.deepseek.com/chat/completions' },
    perplexity: { env: 'PERPLEXITY_API_URL', fallback: 'https://api.perplexity.ai/chat/completions' },
    openrouter: { env: 'OPENROUTER_URL', fallback: 'https://openrouter.ai/api/v1/chat/completions' },
  };
  const target = compatible[provider] || compatible.openrouter;
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = process.env.PUBLIC_URL || 'https://oneask.site';
    headers['X-Title'] = 'OneAsk';
  }

  const body = {
    model: providerModel,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    stream: true,
  };
  if (provider === 'openai') body.max_completion_tokens = maxTokens;
  else body.max_tokens = maxTokens;

  return { url: envUrl(target.env, target.fallback), headers, body };
}

async function errorFromResponse(response) {
  const raw = await response.text().catch(() => '');
  let info;
  try {
    const json = JSON.parse(raw);
    info = json?.error ?? json;
  } catch {
    info = { message: String(raw || '').replace(/\s+/g, ' ').slice(0, 300) };
  }
  return new UpstreamError(response.status, info);
}

async function consumeSse(response, handleData) {
  if (!response.body) {
    throw new UpstreamError(0, { message: 'The model returned an empty stream.' });
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let dataLines = [];

  const flush = () => {
    if (!dataLines.length) return;
    const payload = dataLines.join('\n');
    dataLines = [];
    handleData(payload);
  };

  const handleLine = (rawLine) => {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
    if (line === '') {
      flush();
      return;
    }
    if (line.startsWith(':')) return;
    if (line.startsWith('data:')) {
      const rest = line.slice(5);
      dataLines.push(rest.startsWith(' ') ? rest.slice(1) : rest);
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index;
      while ((index = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, index);
        buffer = buffer.slice(index + 1);
        handleLine(line);
      }
    }
    buffer += decoder.decode();
    if (buffer) handleLine(buffer);
    flush();
  } catch (error) {
    try {
      await reader.cancel();
    } catch {
      // The stream is already closed.
    }
    throw error;
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Ignore a released reader.
    }
  }
}

function extractContent(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('');
  }
  return '';
}

function collectOpenAiCitations(choice) {
  const urls = [];
  const lists = [
    choice.delta?.annotations,
    choice.message?.annotations,
    choice.delta?.citations,
    choice.citations,
    choice.message?.citations,
  ];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === 'string') {
        urls.push(item);
        continue;
      }
      const url = item?.url_citation?.url || item?.url || item?.web?.uri;
      if (typeof url === 'string') urls.push(url);
    }
  }
  return urls;
}

export async function streamModel({
  provider,
  providerModel,
  system,
  user,
  maxTokens,
  apiKey,
  signal,
  onText,
  onCitations,
}) {
  const request = buildRequest(provider, { apiKey, providerModel, system, user, maxTokens });
  const emitText = typeof onText === 'function' ? onText : () => {};
  const emitCitations = typeof onCitations === 'function' ? onCitations : () => {};
  const seenCitations = new Set();
  const cite = (urls) => {
    const fresh = [];
    for (const url of urls) {
      if (typeof url === 'string' && /^https?:\/\//.test(url) && !seenCitations.has(url)) {
        seenCitations.add(url);
        fresh.push(url);
      }
    }
    if (fresh.length) emitCitations(fresh);
  };

  let response;
  try {
    response = await fetch(request.url, {
      method: 'POST',
      signal,
      headers: request.headers,
      body: JSON.stringify(request.body),
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new UpstreamError(0, { message: error?.message || 'Could not reach the AI provider.' });
  }

  if (!response.ok) throw await errorFromResponse(response);

  let text = '';
  const push = (chunk) => {
    if (!chunk) return;
    text += chunk;
    emitText(chunk);
  };

  if (provider === 'anthropic') {
    await consumeSse(response, (payload) => {
      if (!payload || payload === '[DONE]') return;
      let json;
      try {
        json = JSON.parse(payload);
      } catch {
        return;
      }
      if (json.type === 'error') {
        throw new UpstreamError(0, json.error || { message: 'The model provider returned an error.' });
      }
      if (json.type === 'content_block_start' && json.content_block?.type === 'text') {
        if (json.content_block.text) push(json.content_block.text);
      }
      if (json.type === 'content_block_delta' && json.delta) {
        if (typeof json.delta.text === 'string' && (json.delta.type === 'text_delta' || !json.delta.type)) {
          push(json.delta.text);
        }
        if (json.delta.type === 'citations_delta' && json.delta.citation?.url) {
          cite([json.delta.citation.url]);
        }
      }
    });
    return text;
  }

  if (provider === 'google') {
    await consumeSse(response, (payload) => {
      if (!payload || payload === '[DONE]') return;
      let json;
      try {
        json = JSON.parse(payload);
      } catch {
        return;
      }
      if (json.error) throw new UpstreamError(json.error.code || 0, json.error);
      const candidate = json.candidates?.[0];
      if (!candidate) return;
      const parts = candidate.content?.parts || [];
      for (const part of parts) {
        if (!part || part.thought) continue;
        if (typeof part.text === 'string') push(part.text);
      }
      const chunks = candidate.groundingMetadata?.groundingChunks || [];
      cite(chunks.map((chunk) => chunk?.web?.uri).filter(Boolean));
    });
    return text;
  }

  // OpenAI-compatible: openai, xai, deepseek, perplexity, openrouter.
  await consumeSse(response, (payload) => {
    if (!payload || payload === '[DONE]') return;
    let json;
    try {
      json = JSON.parse(payload);
    } catch {
      return;
    }
    if (json.error) throw new UpstreamError(0, json.error);
    const choice = json.choices?.[0];
    if (choice) {
      const delta = choice.delta || {};
      const chunk = extractContent(delta.content) || extractContent(choice.message?.content);
      if (chunk) push(chunk);
      cite(collectOpenAiCitations(choice));
    }
    if (Array.isArray(json.citations)) {
      cite(json.citations.filter((item) => typeof item === 'string'));
    }
    if (Array.isArray(json.search_results)) {
      cite(json.search_results.map((item) => item?.url).filter(Boolean));
    }
  });
  return text;
}
