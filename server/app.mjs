import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EFFORTS, MODEL_OPTIONS, SKILLS, buildPacket, toPublicPacket } from '../shared/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OPENROUTER_URL = process.env.OPENROUTER_URL || 'https://openrouter.ai/api/v1/chat/completions';
const VALID_SKILLS = new Set(SKILLS.map((skill) => skill.id));
const KNOWN_MODELS = new Set(MODEL_OPTIONS.map((model) => model.id));
const CUSTOM_MODEL_RE = /^[A-Za-z0-9][\w.-]*\/[\w.:-]+$/;
const MAX_MODEL_CHARS = 140;
const MAX_PROMPT_CHARS = 6000;

export function createApp({ serveStatic = true } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '300kb' }));

  app.get('/api/config', (_req, res) => {
    res.json({
      serverKey: Boolean((process.env.OPENROUTER_API_KEY || '').trim()),
      modelCount: MODEL_OPTIONS.length,
      skillCount: SKILLS.length,
    });
  });

  app.post('/api/dispatch', async (req, res) => {
    const userKey = String(req.header('x-openrouter-key') || '').trim();
    const apiKey = userKey || (process.env.OPENROUTER_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(401).json({
        error: 'No OpenRouter key connected. Add one to run live asks.',
        code: 'no_key',
      });
    }

    const prompt = typeof req.body?.request === 'string' ? req.body.request.trim() : '';
    if (!prompt) {
      return res.status(400).json({ error: 'Write an ask first.', code: 'empty_request' });
    }
    if (prompt.length > MAX_PROMPT_CHARS) {
      return res.status(400).json({
        error: `Keep your ask under ${MAX_PROMPT_CHARS.toLocaleString()} characters.`,
        code: 'too_long',
      });
    }

    const model = typeof req.body?.model === 'string' ? req.body.model.trim() : '';
    if (!model) {
      return res.status(400).json({ error: 'Pick one AI model first.', code: 'no_model' });
    }
    if (!KNOWN_MODELS.has(model) && (model.length > MAX_MODEL_CHARS || !CUSTOM_MODEL_RE.test(model))) {
      return res.status(400).json({
        error: 'That model ID does not look right. Use the maker/model format, like openai/gpt-6.2-sol.',
        code: 'bad_model',
      });
    }

    const aiId = typeof req.body?.aiId === 'string' ? req.body.aiId : '';
    const effort = EFFORTS[req.body?.effort] ? req.body.effort : 'max';
    const rawSkills = Array.isArray(req.body?.skills) ? req.body.skills : [];
    const skills = [...new Set(rawSkills.filter((id) => VALID_SKILLS.has(id)))];

    const packet = buildPacket(prompt, { model, aiId, effort, skills });

    res.status(200);
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const runController = new AbortController();
    let closed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        closed = true;
        runController.abort();
      }
    });

    const send = (event) => {
      if (closed || res.writableEnded) return;
      res.write(`${JSON.stringify(event)}\n`);
    };

    try {
      send({ type: 'start', packet: toPublicPacket(packet), effort });

      const result = await runOne(packet, { apiKey, effort, signal: runController.signal, send });
      if (closed) return;

      if (!result.ok) {
        send({ type: 'failed', code: result.code || 'failed', message: result.message });
      }
      res.end();
    } catch (error) {
      if (closed) return;
      const mapped = mapUpstreamError(0, { message: error?.message || '' });
      send({ type: 'failed', code: mapped.code, message: mapped.message });
      if (!res.writableEnded) res.end();
    }
  });

  // Serve the built site when it exists (npm run build && npm start).
  if (serveStatic) {
    const distDir = path.resolve(__dirname, '../dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((req, res, next) => {
        if (req.method === 'GET' && !req.path.startsWith('/api/')) {
          const indexFile = path.join(distDir, 'index.html');
          if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
        }
        return next();
      });
    }
  }

  app.use((error, _req, res, _next) => {
    if (res.headersSent) return;
    const status = error?.type === 'entity.too.large' ? 413 : 400;
    res.status(status).json({
      error: status === 413 ? 'That request is too large.' : 'Bad request.',
      code: status === 413 ? 'too_large' : 'bad_request',
    });
  });

  return app;
}

async function runOne(packet, { apiKey, effort, signal, send }) {
  const startedAt = Date.now();
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), 120_000);

  send({ type: 'status', status: 'thinking' });
  let sawText = false;

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: openRouterHeaders(apiKey),
      body: JSON.stringify({
        model: packet.model,
        messages: [
          { role: 'system', content: packet.added },
          { role: 'user', content: packet.original },
        ],
        stream: true,
        max_tokens: EFFORTS[effort]?.maxTokens || 5000,
      }),
    });

    if (!response.ok) {
      const raw = await response.text().catch(() => '');
      const mapped = mapUpstreamError(response.status, parseUpstreamError(raw));
      send({ type: 'error', code: mapped.code, error: mapped.message, ms: Date.now() - startedAt });
      return { ok: false, ...mapped };
    }

    if (!response.body) {
      throw new Error('The model returned an empty stream.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const citations = [];
    let buffer = '';
    let text = '';

    const handleLine = (rawLine) => {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) return;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') return;

      let json;
      try {
        json = JSON.parse(payload);
      } catch {
        return;
      }

      if (json.error) {
        const mapped = mapUpstreamError(json.error.code || 502, json.error);
        throw Object.assign(new Error(mapped.message), { mappedCode: mapped.code });
      }

      const choice = json.choices?.[0];
      if (!choice) return;

      const delta = choice.delta || {};
      const chunk = extractContent(delta.content) || extractContent(choice.message?.content);
      if (chunk) {
        text += chunk;
        if (!sawText) {
          sawText = true;
          send({ type: 'status', status: 'answering' });
        }
        send({ type: 'delta', text: chunk });
      }
      collectCitations(choice, citations);
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newlineAt;
      while ((newlineAt = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, newlineAt);
        buffer = buffer.slice(newlineAt + 1);
        handleLine(line);
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) handleLine(buffer);

    if (!text.trim()) {
      const mapped = { code: 'empty', message: 'The model sent back an empty answer.' };
      send({ type: 'error', code: mapped.code, error: mapped.message, ms: Date.now() - startedAt });
      return { ok: false, ...mapped };
    }

    const uniqueCitations = [...new Set(citations)].slice(0, 8);
    const ms = Date.now() - startedAt;
    send({ type: 'done', text, ms, citations: uniqueCitations });
    return { ok: true, text, ms, citations: uniqueCitations };
  } catch (error) {
    if (signal.aborted) {
      return { ok: false, code: 'cancelled', message: 'Cancelled' };
    }
    const mapped = error.mappedCode
      ? { code: error.mappedCode, message: error.message }
      : mapUpstreamError(error?.status || 0, { message: error?.message || '', name: error?.name || '' });
    send({ type: 'error', code: mapped.code, error: mapped.message, ms: Date.now() - startedAt });
    return { ok: false, ...mapped };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}

function openRouterHeaders(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': process.env.PUBLIC_URL || 'https://oneask.site',
    'X-Title': 'OneAsk',
  };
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

function collectCitations(choice, citations) {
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
      const url = item?.url_citation?.url || item?.url || (typeof item === 'string' ? item : '');
      if (typeof url === 'string' && /^https?:\/\//.test(url)) citations.push(url);
    }
  }
}

function parseUpstreamError(raw) {
  try {
    const json = JSON.parse(raw);
    return json.error || json;
  } catch {
    return { message: String(raw || '').replace(/\s+/g, ' ').slice(0, 300) };
  }
}

function mapUpstreamError(status, info) {
  const message = String(info?.message || '').toLowerCase();
  const code = String(info?.code || '');
  const timeout =
    info?.name === 'AbortError' ||
    status === 408 ||
    status === 504 ||
    /timeout|timed out|aborted due to/.test(message);

  if (status === 401 || status === 403 || /invalid.*key|user not found/.test(message)) {
    return {
      code: 'invalid_key',
      message: 'OpenRouter rejected the API key. Check the key or connect a new one.',
    };
  }
  if (status === 402 || /insufficient credits|not enough credits|requires more credits/.test(message)) {
    return {
      code: 'credits',
      message: 'OpenRouter says this key is out of credits. Add credits or use another key.',
    };
  }
  if (status === 429) {
    return { code: 'rate_limit', message: 'The model is rate-limited right now. Try again in a moment.' };
  }
  if (status === 404 || code === 'model_not_found') {
    return {
      code: 'unavailable',
      message: 'This model is not available on your key right now. Pick another model or check your OpenRouter access.',
    };
  }
  if (timeout) {
    return { code: 'timeout', message: 'The model took too long to answer. Try again or use Quick mode.' };
  }
  if (/moderation|content policy|flagged|violat/.test(message)) {
    return { code: 'blocked', message: 'The model declined the request.' };
  }
  const short = info?.message
    ? String(info.message).replace(/\s+/g, ' ').slice(0, 160)
    : 'Something went wrong.';
  return { code: 'upstream', message: `The model hit an error: ${short}` };
}
