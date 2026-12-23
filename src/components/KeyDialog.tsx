import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, LockKeyhole, ShieldCheck, X } from 'lucide-react';
import { PROVIDERS, PROVIDER_IDS } from '../lib/engine';

interface KeyDialogProps {
  open: boolean;
  provider: string;
  keys: Record<string, string>;
  serverKeys: Record<string, boolean>;
  pending: boolean;
  onClose: () => void;
  onSelectProvider: (provider: string) => void;
  onSave: (provider: string, key: string) => void;
  onRemove: (provider: string) => void;
  onSample: () => void;
}

export function KeyDialog({
  open,
  provider,
  keys,
  serverKeys,
  pending,
  onClose,
  onSelectProvider,
  onSave,
  onRemove,
  onSample,
}: KeyDialogProps) {
  const selected = PROVIDERS[provider] || PROVIDERS.openai;
  const [input, setInput] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setInput(keys[provider] || '');
    setShow(false);
    setError('');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
    // Reset only when the dialog opens or the selected maker changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, provider]);

  if (!open) return null;

  const save = () => {
    const key = input.trim();
    if (!key && !serverKeys[provider]) {
      setError(`Paste your ${selected.name} key first.`);
      return;
    }
    onSave(provider, key);
  };

  const saveLabel = pending
    ? serverKeys[provider] && !input.trim()
      ? 'Use site key & send'
      : 'Save & send my ask'
    : 'Save key';

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="key-dialog-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <span className="eyebrow">
          <span className="eyebrow-dot" />
          CONNECT YOUR AI
        </span>
        <h2 id="key-dialog-title">
          Connect your AI. <em>One key, your credits.</em>
        </h2>
        <p>
          Use the key from the AI maker you already use. OneAsk sends your ask to that model only,
          using your key and your credits. Connect as many makers as you like.
        </p>

        {!pending && (
          <div className="key-providers" role="tablist" aria-label="AI maker">
            {PROVIDER_IDS.map((id) => {
              const item = PROVIDERS[id];
              if (!item) return null;
              const connected = Boolean(serverKeys[id] || keys[id]);
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={id === provider}
                  className={`key-provider ${id === provider ? 'active' : ''} ${connected ? 'connected' : ''}`}
                  onClick={() => onSelectProvider(id)}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        )}

        <div className="key-step">
          <span className="key-step-num">1</span>
          <div>
            <a
              className="btn btn-accent btn-sm"
              href={selected.keysUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get your {selected.name} key <ArrowUpRight size={15} />
            </a>
            <p className="key-step-hint">{selected.blurb} Copy the key, then paste it here.</p>
          </div>
        </div>

        <div className="key-step">
          <span className="key-step-num">2</span>
          <div className="key-step-main">
            <label className="field-label" htmlFor="ai-key">
              {selected.keyLabel}
            </label>
            <div className="key-field">
              <LockKeyhole size={16} aria-hidden="true" />
              <input
                ref={inputRef}
                id="ai-key"
                type={show ? 'text' : 'password'}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  if (error) setError('');
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') save();
                }}
                placeholder={selected.keyHint}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="reveal-btn"
                onClick={() => setShow((value) => !value)}
                aria-label={show ? 'Hide key' : 'Show key'}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {serverKeys[provider] && (
              <p className="key-server-note">
                This site already has a {selected.name} key connected. Leave the box empty to use
                it, or paste your own key to use your credits.
              </p>
            )}
            {error && <p className="field-error">{error}</p>}
          </div>
        </div>

        <div className="privacy-note">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>
            Your keys are stored only in this browser, one per maker. A key passes through this
            site&apos;s server to your selected maker for each run and is never saved on the server.
          </span>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={save}>
            {saveLabel} <ArrowUpRight size={16} />
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          {keys[provider] && (
            <button
              type="button"
              className="modal-remove"
              onClick={() => {
                setInput('');
                setError('');
                onRemove(provider);
              }}
            >
              Remove saved key
            </button>
          )}
        </div>

        {pending && (
          <p className="modal-alt">
            Not ready to connect?{' '}
            <button type="button" className="text-link" onClick={onSample}>
              Watch a sample run instead
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
