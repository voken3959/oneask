import type { AskConfig, StreamEvent } from '../types';

const KEYS_STORAGE = 'oneask.keys.v2';
const LEGACY_OPENROUTER_KEY = 'oneask.openrouter.key';

function cleanMap(value: unknown): Record<string, string> {
  const keys: Record<string, string> = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return keys;
  for (const [provider, key] of Object.entries(value as Record<string, unknown>)) {
    if (typeof key === 'string' && key.trim()) keys[provider] = key.trim();
  }
  return keys;
}

export function loadKeys(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(KEYS_STORAGE);
    let keys: Record<string, string> = {};
    if (raw) {
      try {
        keys = cleanMap(JSON.parse(raw));
      } catch {
        keys = {};
      }
    }

    const legacy = window.localStorage.getItem(LEGACY_OPENROUTER_KEY);
    if (legacy && legacy.trim()) {
      if (!keys.openrouter) {
        keys = { ...keys, openrouter: legacy.trim() };
        window.localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys));
      }
      window.localStorage.removeItem(LEGACY_OPENROUTER_KEY);
    }
    return keys;
  } catch {
    return {};
  }
}

export function loadKey(provider: string): string {
  return loadKeys()[provider] || '';
}

export function storeKey(provider: string, key: string): void {
  try {
    const keys = loadKeys();
    const clean = String(key || '').trim();
    if (clean) keys[provider] = clean;
    else delete keys[provider];

    if (Object.keys(keys).length > 0) {
      window.localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys));
    } else {
      window.localStorage.removeItem(KEYS_STORAGE);
    }
  } catch {
    // Private mode or storage blocked: the key still works for this tab.
  }
}

export async function streamDispatch(
  config: AskConfig,
  apiKey: string | undefined,
  onEvent: (event: StreamEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['x-ai-key'] = apiKey;

  const response = await fetch('/api/dispatch', {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({
      request: config.prompt,
      effort: config.effort,
      skills: config.skills,
      model: config.model,
      aiId: config.aiId,
      output: config.output,
    }),
  });

  if (!response.ok) {
    let message = `The run could not start (${response.status}).`;
    let code = 'http_error';
    try {
      const data = await response.json();
      if (typeof data?.error === 'string') message = data.error;
      if (typeof data?.code === 'string') code = data.code;
    } catch {
      // Keep the default message.
    }
    const error = new Error(message) as Error & { code?: string };
    error.code = code;
    throw error;
  }

  if (!response.body) {
    throw new Error('This browser cannot stream answers. Try a newer browser.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const flush = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      onEvent(JSON.parse(trimmed) as StreamEvent);
    } catch {
      // Ignore a malformed line and keep the stream alive.
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let newlineAt: number;
    while ((newlineAt = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, newlineAt);
      buffer = buffer.slice(newlineAt + 1);
      flush(line);
    }
  }
  buffer += decoder.decode();
  if (buffer.trim()) flush(buffer);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the older copy method.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function formatMs(ms: number | undefined): string {
  if (ms === undefined || Number.isNaN(ms)) return '—';
  if (ms < 1000) return `${Math.max(0, Math.round(ms))} ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}m ${String(rest).padStart(2, '0')}s`;
}

export function formatElapsed(ms: number): string {
  return `${Math.max(0, ms / 1000).toFixed(1)}s`;
}
