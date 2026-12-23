import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  Copy,
  FlaskConical,
  KeyRound,
  Link2,
  LoaderCircle,
  Radio,
  RotateCcw,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { AI_FAMILIES, EFFORTS, SKILLS } from '../lib/engine';
import { copyText, formatElapsed, formatMs } from '../lib/client';
import type { AskConfig, ResultStatus, RunState } from '../types';
import { AiMark, MarkdownAnswer } from './Ui';

interface StudioProps {
  run: RunState;
  elapsedMs: number;
  hasKey: boolean;
  onEdit: () => void;
  onRunAgain: () => void;
  onConnectKey: (pending?: AskConfig) => void;
}

function findAi(id: string) {
  return AI_FAMILIES.find((ai) => ai.id === id) || AI_FAMILIES[0];
}

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function statusText(status: ResultStatus) {
  if (status === 'queued') return 'Queued';
  if (status === 'thinking') return 'Thinking…';
  if (status === 'answering') return 'Writing…';
  if (status === 'done') return 'Done';
  return 'No answer';
}

function Citations({ urls }: { urls: string[] }) {
  if (!urls.length) return null;
  return (
    <div className="citations" aria-label="Sources">
      {urls.map((url) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
          <Link2 size={11} /> {domainOf(url)}
        </a>
      ))}
    </div>
  );
}

export function Studio({ run, elapsedMs, hasKey, onEdit, onRunAgain, onConnectKey }: StudioProps) {
  const { config, packet, result, phase } = run;
  const [copied, setCopied] = useState<string | null>(null);
  const copyTimer = useRef<number | null>(null);
  const prevPhase = useRef(run.phase);
  const ai = findAi(packet.aiId);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    setCopied(null);
  }, [run.startedAt]);

  useEffect(() => {
    const previous = prevPhase.current;
    prevPhase.current = run.phase;
    if (run.phase === 'done' && previous !== 'done') {
      const timer = window.setTimeout(() => {
        document.getElementById('answer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [run.phase, run.startedAt]);

  const copy = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(key);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(null), 1800);
  };

  const totalMs = run.endedAt ? run.endedAt - run.startedAt : elapsedMs;
  const activeSkills = SKILLS.filter((skill) => packet.skills.includes(skill.id));

  const stepStates: ('done' | 'active' | 'pending' | 'error')[] =
    phase === 'done'
      ? ['done', 'done', 'done', 'done']
      : phase === 'failed'
        ? ['done', 'done', 'error', 'pending']
        : ['done', 'done', 'active', 'pending'];
  const steps = ['You asked', 'Layer added', 'Model answers', 'Answer ready'];

  const title =
    phase === 'done'
      ? 'Here is your answer.'
      : phase === 'failed'
        ? 'That run hit a snag.'
        : 'Your model is on it.';

  const subtitle =
    phase === 'done'
      ? `One ask, one model, one layer on top. ${packet.name} answered in ${formatMs(result.ms)}.`
      : phase === 'failed'
        ? 'No answer this time. Your ask and its layer are ready if you want to try again.'
        : `${packet.modelLabel} has your ask and the layer beside it. The answer will appear here when it lands.`;

  const isKeyProblem = ['invalid_key', 'credits', 'no_key'].includes(run.error?.code || '');

  return (
    <main className="studio">
      <div className="wrap">
        <div className="studio-topline">
          <button type="button" className="back-link" onClick={onEdit}>
            <ArrowLeft size={15} /> {phase === 'running' ? 'Stop & edit ask' : 'Edit ask'}
          </button>
          <div className="studio-status">
            <span className={`mode-chip ${run.sample ? 'sample' : 'live'}`}>
              {run.sample ? <FlaskConical size={13} /> : <Radio size={13} />}
              {run.sample ? 'Sample run' : 'Live run'}
            </span>
            <span className="timer-chip">
              <Timer size={14} />
              {formatElapsed(totalMs)} {phase === 'running' ? 'elapsed' : 'total'}
            </span>
          </div>
        </div>

        {run.sample && (
          <div className="sample-banner" role="note">
            <FlaskConical size={17} />
            <span>
              <strong>Sample run.</strong> This is a built-in example answer, not live AI output.
            </span>
            {!hasKey && (
              <button type="button" className="banner-btn" onClick={() => onConnectKey()}>
                Connect AI to run yours
              </button>
            )}
          </div>
        )}

        <div className="studio-title-row">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" /> YOUR ASK
            </span>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
        </div>

        <ol className="steps" aria-label="Run progress">
          {steps.map((step, index) => {
            const state = stepStates[index];
            return (
              <li key={step} className={`step ${state}`} aria-current={state === 'active' ? 'step' : undefined}>
                <span className="step-num">
                  {state === 'done' ? (
                    <Check size={12} strokeWidth={3} />
                  ) : state === 'error' ? (
                    <X size={12} strokeWidth={3} />
                  ) : (
                    index + 1
                  )}
                </span>
                <span>{step}</span>
              </li>
            );
          })}
        </ol>

        <section className="ask-card" aria-label="Your ask">
          <div className="ask-main">
            <span className="micro-label">YOU SAID</span>
            <p className="ask-quote">&ldquo;{config.prompt}&rdquo;</p>
          </div>
          <div className="ask-meta">
            <div className="meta-chips">
              <span className="meta-chip accent">{EFFORTS[config.effort].label}</span>
              {activeSkills.length === 0 ? (
                <span className="meta-chip">No extra skills</span>
              ) : (
                activeSkills.map((skill) => (
                  <span key={skill.id} className="meta-chip">
                    {skill.label}
                  </span>
                ))
              )}
              <span className="meta-chip">{packet.modelLabel}</span>
            </div>
            <span className="ask-meta-note">Your words stay untouched. The layer is on the right.</span>
          </div>
        </section>

        {phase === 'failed' && (
          <div className="failure-panel" role="alert">
            <span className="failure-icon">
              <CircleAlert size={22} />
            </span>
            <div className="failure-copy">
              <strong>No answer came back.</strong>
              <p>{run.error?.message || 'Something went wrong on the way to the model. Try again.'}</p>
            </div>
            <div className="failure-actions">
              {isKeyProblem && (
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  onClick={() => onConnectKey(run.config)}
                >
                  <KeyRound size={14} /> {run.error?.code === 'credits' ? 'Use another key' : 'Connect key'}
                </button>
              )}
              <button type="button" className="btn btn-sm" onClick={onRunAgain}>
                <RotateCcw size={14} /> Try again
              </button>
            </div>
          </div>
        )}

        <section className="winner-spotlight" id="answer" aria-label={`Answer from ${packet.name}`}>
          <div className="winner-main">
            <div className="winner-top">
              {phase === 'done' ? (
                <span className="ribbon">
                  <Check size={14} strokeWidth={3} /> Your answer
                </span>
              ) : phase === 'failed' ? (
                <span className="ribbon error">
                  <X size={14} strokeWidth={3} /> No answer
                </span>
              ) : (
                <span className="ribbon">
                  <LoaderCircle size={14} className="spin" />
                  {result.status === 'answering' ? 'Writing now' : 'Working on it'}
                </span>
              )}
              <span className="judge-note">
                <Sparkles size={13} />
                {phase === 'done'
                  ? `Answered in ${formatMs(result.ms)}`
                  : phase === 'failed'
                    ? 'Nothing came back'
                    : statusText(result.status)}
              </span>
            </div>

            <div className="winner-ai">
              <AiMark ai={ai} size="lg" />
              <div>
                <h2>{packet.name}</h2>
                <span className="model-tag">{packet.modelLabel} · your pick</span>
              </div>
            </div>

            {phase === 'running' && (result.status === 'queued' || result.status === 'thinking') && (
              <div className="thinking-box">
                <LoaderCircle size={16} className="spin" />
                <span>
                  {result.status === 'queued' ? 'Sending your ask…' : 'Working through your ask…'}
                </span>
              </div>
            )}

            {phase === 'running' && result.status === 'answering' && (
              <div className="stream-text winner-answer">
                {result.text}
                <span className="caret" aria-hidden="true" />
              </div>
            )}

            {phase === 'done' && <MarkdownAnswer text={result.text} className="winner-answer" />}
            {phase === 'done' && <Citations urls={result.citations || []} />}

            {phase === 'failed' && (
              <div className="error-box">
                <CircleAlert size={16} />
                <span>{run.error?.message || result.error || 'No answer came back.'}</span>
              </div>
            )}

            {phase === 'done' && (
              <div className="winner-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => copy('answer', result.text)}
                >
                  {copied === 'answer' ? <Check size={15} /> : <Copy size={15} />}
                  {copied === 'answer' ? 'Copied answer' : 'Copy answer'}
                </button>
                <button type="button" className="btn" onClick={() => copy('prompt', packet.fullPrompt)}>
                  {copied === 'prompt' ? <Check size={15} /> : <Copy size={15} />}
                  {copied === 'prompt' ? 'Copied prompt' : 'Copy full prompt'}
                </button>
                <span className="meta">
                  {packet.modelLabel} answered in {formatMs(result.ms)} · total run {formatMs(totalMs)}
                </span>
              </div>
            )}
          </div>

          <aside className="layer-panel" aria-label="Prompt sent to the model">
            <span className="micro-label on-dark">THE PROMPT WE SENT</span>
            <h3>What we added for {packet.name}.</h3>
            <p className="layer-note">
              Your words stayed the same. We put this layer on top before sending.
            </p>

            <div className="pair-block">
              <span className="pair-label">YOU SAID</span>
              <blockquote className="said-box">{packet.original}</blockquote>
            </div>

            <div className="pair-block">
              <span className="pair-label accent">+ WE ADDED ON TOP</span>
              <div className="added-box">{packet.added}</div>
            </div>

            <details>
              <summary>See the full prompt exactly as sent</summary>
              <pre>{packet.fullPrompt}</pre>
            </details>

            <button
              type="button"
              className="btn btn-ghost-on-dark"
              onClick={() => copy('layer', packet.fullPrompt)}
            >
              {copied === 'layer' ? <Check size={15} /> : <Copy size={15} />}
              {copied === 'layer' ? 'Copied full prompt' : 'Copy full prompt'}
            </button>
          </aside>
        </section>

        {phase !== 'running' && (
          <div className="studio-end">
            <button type="button" className="btn btn-accent" onClick={onEdit}>
              Ask something new <ArrowUpRight size={16} />
            </button>
            <button type="button" className="btn" onClick={onRunAgain}>
              <RotateCcw size={15} /> Run it again
            </button>
            <span className="end-note">
              Running again sends one fresh request to {packet.modelLabel}.
            </span>
          </div>
        )}
      </div>
    </main>
  );
}
