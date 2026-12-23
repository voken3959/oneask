import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_OUTPUT,
  EFFORTS,
  MODEL_OPTIONS,
  OUTPUTS,
  PROVIDERS,
  SKILLS,
} from '../shared/catalog.js';
import { buildPacket, toPublicPacket } from '../shared/engine.js';
import { UpstreamError, getServerKey, serverKeys, streamModel } from './providers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VALID_SKILLS = new Set(SKILLS.map((skill) => skill.id));
const VALID_OUTPUTS = new Set(OUTPUTS.map((output) => output.id));
const KNOWN_MODELS = new Set(MODEL_OPTIONS.map((model) => model.id));
const CUSTOM_MODEL_RE = /^[A-Za-z0-9][\w.-]*\/[\w.:-]+$/;
const MAX_MODEL_CHARS = 140;
const MAX_PROMPT_CHARS = 6000;

export function createApp({ serveStatic = true } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '300kb' }));

  app.get('/api/config', (_req, res) => {
    const providers = serverKeys();
    res.json({
      serverKey: Object.values(providers).some(Boolean),
      providers,
      modelCount: MODEL_OPTIONS.length,
      skillCount: SKILLS.length,
      outputCount: OUTPUTS.length,
    });
  });

  app.post('/api/dispatch', async (req, res) => {
    const userKey = String(req.header('x-ai-key') || '').trim();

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
    const output = VALID_OUTPUTS.has(req.body?.output) ? req.body.output : DEFAULT_OUTPUT;

    const packet = buildPacket(prompt, { model, aiId, effort, skills, output });
    const apiKey = userKey || getServerKey(packet.provider);
    if (!apiKey) {
      const providerName = PROVIDERS[packet.provider]?.name || 'AI';
      return res.status(401).json({
        error: `No ${providerName} key connected. Add one to run live asks.`,
        code: 'no_key',
      });
    }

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
      const providerName = PROVIDERS[packet.provider]?.name || 'The model provider';
      const mapped = mapUpstreamError(0, { message: error?.message || '' }, providerName);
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
  if (signal.aborted) controller.abort();
  signal.addEventListener('abort', onAbort, { once: true });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 120_000);

  send({ type: 'status', status: 'thinking' });
  let sawText = false;
  const citations = [];

  try {
    const text = await streamModel({
      provider: packet.provider,
      providerModel: packet.providerModel,
      system: packet.added,
      user: packet.original,
      maxTokens: EFFORTS[effort]?.maxTokens || 5000,
      apiKey,
      signal: controller.signal,
      onText: (chunk) => {
        if (!chunk) return;
        if (!sawText) {
          sawText = true;
          send({ type: 'status', status: 'answering' });
        }
        send({ type: 'delta', text: chunk });
      },
      onCitations: (urls) => {
        if (!Array.isArray(urls)) return;
        for (const url of urls) {
          if (typeof url !== 'string' || !/^https?:\/\//.test(url)) continue;
          if (citations.includes(url) || citations.length >= 8) continue;
          citations.push(url);
        }
      },
    });

    if (!String(text || '').trim()) {
      const mapped = { code: 'empty', message: 'The model sent back an empty answer.' };
      send({ type: 'error', code: mapped.code, error: mapped.message, ms: Date.now() - startedAt });
      return { ok: false, ...mapped };
    }

    const ms = Date.now() - startedAt;
    send({ type: 'done', text, ms, citations });
    return { ok: true, text, ms, citations };
  } catch (error) {
    if (signal.aborted) {
      return { ok: false, code: 'cancelled', message: 'Cancelled' };
    }
    const providerName = PROVIDERS[packet.provider]?.name || 'The model provider';
    let mapped;
    if (timedOut && (error?.name === 'AbortError' || controller.signal.aborted)) {
      mapped = { code: 'timeout', message: 'The model took too long to answer. Try again or use Quick mode.' };
    } else if (error instanceof UpstreamError) {
      mapped = mapUpstreamError(error.status, error.info || { message: error.message }, providerName);
    } else {
      mapped = mapUpstreamError(
        0,
        { message: error?.message || '', name: error?.name || '' },
        providerName,
      );
    }
    send({ type: 'error', code: mapped.code, error: mapped.message, ms: Date.now() - startedAt });
    return { ok: false, ...mapped };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}

function mapUpstreamError(status, info, providerName = 'The model provider') {
  const message = String(info?.message || '').toLowerCase();
  const code = String(info?.code || '');
  const timeout =
    info?.name === 'AbortError' ||
    status === 408 ||
    status === 504 ||
    /timeout|timed out|aborted due to|deadline exceeded/.test(message);

  if (
    status === 401 ||
    status === 403 ||
    /invalid.*key|incorrect api key|api key not valid|api_key_invalid|user not found|unauthorized|authentication/.test(
      message,
    )
  ) {
    return {
      code: 'invalid_key',
      message: `${providerName} rejected the API key. Check the key or connect a new one.`,
    };
  }
  if (
    status === 402 ||
    code === 'insufficient_quota' ||
    /insufficient credits|not enough credits|requires more credits|credit balance|insufficient_quota|exceeded your current quota|billing/.test(
      message,
    )
  ) {
    return {
      code: 'credits',
      message: `${providerName} says this key is out of credits. Add credits or use another key.`,
    };
  }
  if (status === 429) {
    return { code: 'rate_limit', message: 'The model is rate-limited right now. Try again in a moment.' };
  }
  if (
    status === 404 ||
    code === 'model_not_found' ||
    /model.*(not found|does not exist)/.test(message)
  ) {
    return {
      code: 'unavailable',
      message: `This model is not available on your ${providerName} key right now. Pick another model or check your access.`,
    };
  }
  if (timeout) {
    return { code: 'timeout', message: 'The model took too long to answer. Try again or use Quick mode.' };
  }
  if (/moderation|content policy|flagged|violat|safety/.test(message)) {
    return { code: 'blocked', message: 'The model declined the request.' };
  }
  const short = info?.message
    ? String(info.message).replace(/\s+/g, ' ').slice(0, 160)
    : 'Something went wrong.';
  return { code: 'upstream', message: `The model hit an error: ${short}` };
}
