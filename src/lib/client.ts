import type { AskConfig, StreamEvent } from '../types';

const KEY_STORAGE = 'oneask.openrouter.key';

export function loadStoredKey(): string {
  try {
    return window.localStorage.getItem(KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function storeKey(key: string): void {
  try {
    if (key) window.localStorage.setItem(KEY_STORAGE, key);
    else window.localStorage.removeItem(KEY_STORAGE);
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
  if (apiKey) headers['x-openrouter-key'] = apiKey;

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
