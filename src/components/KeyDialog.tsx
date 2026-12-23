import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, LockKeyhole, ShieldCheck, X } from 'lucide-react';

interface KeyDialogProps {
  open: boolean;
  currentKey: string;
  serverKey: boolean;
  pending: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
  onRemove: () => void;
  onSample: () => void;
}

export function KeyDialog({
  open,
  currentKey,
  serverKey,
  pending,
  onClose,
  onSave,
  onRemove,
  onSample,
}: KeyDialogProps) {
  const [input, setInput] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setInput(currentKey);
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
    // Reset only when the dialog opens. The current key is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const save = () => {
    const key = input.trim();
    if (key && !key.startsWith('sk-or-')) {
      setError('OpenRouter keys start with "sk-or-". Check that you copied the whole key.');
      return;
    }
    if (!key && !serverKey) {
      setError('Paste an OpenRouter key first.');
      return;
    }
    onSave(key);
  };

  const saveLabel = pending
    ? serverKey && !input.trim()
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
          CONNECT YOUR KEY
        </span>
        <h2 id="key-dialog-title">
          One key. Your model. <em>No installs.</em>
        </h2>
        <p>
          OneAsk sends your ask and its prompt layer through OpenRouter, using only the model you
          pick. Add your own OpenRouter key to run live asks on your credits. Then choose a model in
          the composer, or paste any other OpenRouter model ID.
        </p>

        <div className="key-step">
          <span className="key-step-num">1</span>
          <div>
            <a
              className="btn btn-accent btn-sm"
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get an OpenRouter key <ArrowUpRight size={15} />
            </a>
            <p className="key-step-hint">Create a key, copy it, then come back here. It starts with sk-or-.</p>
          </div>
        </div>

        <div className="key-step">
          <span className="key-step-num">2</span>
          <div className="key-step-main">
            <label className="field-label" htmlFor="openrouter-key">
              OpenRouter API key
            </label>
            <div className="key-field">
              <LockKeyhole size={16} aria-hidden="true" />
              <input
                ref={inputRef}
                id="openrouter-key"
                type={show ? 'text' : 'password'}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  if (error) setError('');
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') save();
                }}
                placeholder="sk-or-v1-…"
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
            {serverKey && (
              <p className="field-hint">
                This site already has a shared key connected. Leave the box empty to use it, or add
                your own key to use your credits.
              </p>
            )}
            {error && <p className="field-error">{error}</p>}
          </div>
        </div>

        <div className="privacy-note">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>
            Your key is stored only in this browser. It passes through this site&apos;s server to
            OpenRouter for each run and is never saved on the server.
          </span>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={save}>
            {saveLabel} <ArrowUpRight size={16} />
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          {currentKey && (
            <button
              type="button"
              className="modal-remove"
              onClick={() => {
                setInput('');
                setError('');
                onRemove();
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
