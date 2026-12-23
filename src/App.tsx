import { useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import {
  DEFAULT_EFFORT,
  DEFAULT_MODEL,
  DEFAULT_OUTPUT,
  DEFAULT_SKILLS,
  MODEL_OPTIONS,
  PROVIDER_IDS,
  describeAsk,
  providerForModel,
} from './lib/engine';
import { DEMO_ANSWERS, DEMO_LATENCIES, SAMPLE_PROMPT } from './lib/demo';
import { loadKeys, storeKey, streamDispatch } from './lib/client';
import type {
  AskConfig,
  ConfigResponse,
  EffortId,
  KeyDialogState,
  RunState,
  StreamEvent,
} from './types';
import { Landing } from './components/Landing';
import { Studio } from './components/Studio';
import { KeyDialog } from './components/KeyDialog';
import { CUSTOM_MODEL_VALUE } from './components/Composer';
import { Logo } from './components/Ui';

const SAMPLE_SKILLS = [...DEFAULT_SKILLS, 'action'];

function chunkText(text: string, size = 16): string[] {
  const chunks: string[] = [];
  for (let index = 0; index < text.length; index += size) {
    chunks.push(text.slice(index, index + size));
  }
  return chunks;
}

export default function App() {
  const [view, setView] = useState<'home' | 'studio'>('home');
  const [prompt, setPrompt] = useState('');
  const [effort, setEffort] = useState<EffortId>(DEFAULT_EFFORT);
  const [skills, setSkills] = useState<string[]>(DEFAULT_SKILLS);
  const [output, setOutput] = useState<string>(DEFAULT_OUTPUT);
  const [modelId, setModelId] = useState<string>(DEFAULT_MODEL);
  const [customOpen, setCustomOpen] = useState(false);
  const [customModel, setCustomModel] = useState('');

  const [keys, setKeys] = useState<Record<string, string>>(() => loadKeys());
  const [serverKeys, setServerKeys] = useState<Record<string, boolean>>({});
  const [keyDialog, setKeyDialog] = useState<KeyDialogState>({ open: false });

  const [run, setRun] = useState<RunState | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const demoTimers = useRef<number[]>([]);
  const runTokenRef = useRef(0);
  const runFinishedRef = useRef(false);
  const composerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const hasKeyFor = (provider: string) => Boolean(serverKeys[provider] || keys[provider]);
  const anyKey = PROVIDER_IDS.some((id) => hasKeyFor(id));

  const listedOption = MODEL_OPTIONS.find((option) => option.id === modelId) || MODEL_OPTIONS[0];
  const activeModel = customOpen ? customModel.trim() : listedOption.id;
  const activeAiId = customOpen ? '' : listedOption.aiId;
  const activeProvider = providerForModel(activeModel);

  useEffect(() => {
    let alive = true;
    fetch('/api/config')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!alive || !data) return;
        const config = data as Partial<ConfigResponse>;
        setServerKeys(config.providers && typeof config.providers === 'object' ? config.providers : {});
      })
      .catch(() => {
        // The site still works in sample mode if the API is unreachable.
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      demoTimers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (!run || run.phase !== 'running') return undefined;
    const tick = () => setElapsedMs(Date.now() - run.startedAt);
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [run?.phase, run?.startedAt]);

  const clearDemoTimers = () => {
    demoTimers.current.forEach((id) => window.clearTimeout(id));
    demoTimers.current = [];
  };

  const cleanupRun = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearDemoTimers();
    runTokenRef.current += 1;
    runFinishedRef.current = false;
  };

  const applyEvent = (event: StreamEvent) => {
    if (event.type === 'done' || event.type === 'failed') runFinishedRef.current = true;
    setRun((previous) => {
      if (!previous) return previous;
      const next: RunState = { ...previous, result: { ...previous.result } };

      switch (event.type) {
        case 'start':
          if (event.packet) next.packet = event.packet;
          break;
        case 'status': {
          const current = next.result;
          if (event.status === 'thinking' && current.status === 'queued') {
            next.result = { ...current, status: 'thinking' };
          } else if (event.status === 'answering' && current.status !== 'done' && current.status !== 'error') {
            next.result = { ...current, status: 'answering' };
          }
          break;
        }
        case 'delta': {
          const current = next.result;
          if (current.status === 'done' || current.status === 'error') break;
          next.result = {
            status: 'answering',
            text: current.text + event.text,
            ms: current.ms,
          };
          break;
        }
        case 'done': {
          const current = next.result;
          next.result = {
            status: 'done',
            text: event.text || current.text,
            ms: event.ms,
            citations: event.citations || [],
          };
          next.phase = 'done';
          next.endedAt = Date.now();
          break;
        }
        case 'error': {
          next.result = {
            ...next.result,
            status: 'error',
            error: event.error,
            errorCode: event.code,
            ms: event.ms,
          };
          break;
        }
        case 'failed':
          next.phase = 'failed';
          next.endedAt = Date.now();
          next.error = { message: event.message, code: event.code };
          break;
        default:
          break;
      }

      return next;
    });
  };

  const failPendingRun = (message: string, code: string) => {
    setRun((previous) => {
      if (!previous) return previous;
      const result =
        previous.result.status === 'done'
          ? previous.result
          : {
              ...previous.result,
              status: 'error' as const,
              error: message,
              errorCode: code,
            };
      return { ...previous, result, phase: 'failed', endedAt: Date.now(), error: { message, code } };
    });
  };

  const startLiveRun = (config: AskConfig, keyOverride?: string) => {
    cleanupRun();
    const token = runTokenRef.current;
    runFinishedRef.current = false;

    const packet = describeAsk(config.prompt, {
      model: config.model,
      aiId: config.aiId,
      effort: config.effort,
      skills: config.skills,
      output: config.output,
    });
    const startedAt = Date.now();

    setElapsedMs(0);
    setRun({
      config,
      sample: false,
      packet,
      result: { status: 'queued', text: '' },
      phase: 'running',
      startedAt,
    });
    setView('studio');
    window.scrollTo({ top: 0, behavior: 'auto' });

    const controller = new AbortController();
    abortRef.current = controller;
    const apiKey = keyOverride ?? (keys[providerForModel(config.model)] || undefined);

    (async () => {
      try {
        await streamDispatch(
          config,
          apiKey,
          (event) => {
            if (runTokenRef.current !== token) return;
            applyEvent(event);
          },
          controller.signal,
        );
        if (runTokenRef.current !== token || controller.signal.aborted) return;
        if (!runFinishedRef.current) {
          runFinishedRef.current = true;
          failPendingRun('The connection ended before your answer came back. Try again.', 'connection');
        }
      } catch (error) {
        if (runTokenRef.current !== token || controller.signal.aborted) return;
        const failure = error as Error & { code?: string };
        runFinishedRef.current = true;
        failPendingRun(
          failure?.message || 'The run stopped unexpectedly. Try again.',
          failure?.code || 'network',
        );
      }
    })();
  };

  const startDemoRun = () => {
    cleanupRun();
    const token = runTokenRef.current;
    runFinishedRef.current = false;

    const sampleModel = customOpen ? customModel.trim() || DEFAULT_MODEL : listedOption.id;
    const sampleConfig: AskConfig = {
      prompt: SAMPLE_PROMPT,
      effort: DEFAULT_EFFORT,
      skills: [...SAMPLE_SKILLS],
      model: sampleModel,
      aiId: customOpen ? '' : listedOption.aiId,
      output: DEFAULT_OUTPUT,
    };
    const packet = describeAsk(SAMPLE_PROMPT, {
      model: sampleConfig.model,
      aiId: sampleConfig.aiId,
      effort: sampleConfig.effort,
      skills: sampleConfig.skills,
      output: sampleConfig.output,
    });
    const answer = DEMO_ANSWERS[packet.aiId] || DEMO_ANSWERS.claude;
    const latency = DEMO_LATENCIES[packet.aiId] || 1800;
    const startedAt = Date.now();

    setElapsedMs(0);
    setRun({
      config: { ...sampleConfig, aiId: packet.aiId },
      sample: true,
      packet,
      result: { status: 'queued', text: '' },
      phase: 'running',
      startedAt,
    });
    setView('studio');
    setPrompt((previous) => (previous.trim() ? previous : SAMPLE_PROMPT));
    window.scrollTo({ top: 0, behavior: 'auto' });

    const later = (callback: () => void, delay: number) => {
      const id = window.setTimeout(() => {
        if (runTokenRef.current === token) callback();
      }, delay);
      demoTimers.current.push(id);
    };

    const chunks = chunkText(answer, 16);
    later(() => applyEvent({ type: 'status', status: 'thinking' }), 200);
    const startAt = 620;
    chunks.forEach((chunk, index) => {
      later(() => applyEvent({ type: 'delta', text: chunk }), startAt + index * 12);
    });
    later(
      () => applyEvent({ type: 'done', text: answer, ms: latency, citations: [] }),
      startAt + chunks.length * 12 + 60,
    );
  };

  const openKeyDialog = (pending?: AskConfig) => {
    setKeyDialog({
      open: true,
      provider: pending ? providerForModel(pending.model) : activeProvider,
      pending,
    });
  };

  const scrollToComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 380);
  };

  const handleLogoClick = () => {
    if (view === 'studio') {
      cleanupRun();
      setRun(null);
      setView('home');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleEditAsk = () => {
    cleanupRun();
    setRun(null);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.setTimeout(() => {
      composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      textareaRef.current?.focus({ preventScroll: true });
    }, 120);
  };

  const handleSend = () => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt || !activeModel) return;
    const config: AskConfig = {
      prompt: cleanPrompt,
      effort,
      skills: [...skills],
      model: activeModel,
      aiId: activeAiId,
      output,
    };
    if (hasKeyFor(activeProvider)) startLiveRun(config, keys[activeProvider] || undefined);
    else openKeyDialog(config);
  };

  const handleRunAgain = () => {
    if (!run) return;
    if (run.sample) startDemoRun();
    else if (hasKeyFor(providerForModel(run.config.model))) {
      startLiveRun(run.config, keys[providerForModel(run.config.model)] || undefined);
    } else openKeyDialog(run.config);
  };

  const handleKeySave = (provider: string, key: string) => {
    storeKey(provider, key);
    setKeys((previous) => {
      const next = { ...previous };
      if (key) next[provider] = key;
      else delete next[provider];
      return next;
    });
    const pending = keyDialog.pending;
    setKeyDialog({ open: false });
    if (pending && provider === providerForModel(pending.model) && (key || serverKeys[provider])) {
      startLiveRun(pending, key || undefined);
    }
  };

  const handleKeyRemove = (provider: string) => {
    storeKey(provider, '');
    setKeys((previous) => {
      const next = { ...previous };
      delete next[provider];
      return next;
    });
  };

  const handleProviderSelect = (provider: string) => {
    setKeyDialog((previous) => ({ ...previous, provider }));
  };

  const handleSample = () => {
    setKeyDialog({ open: false });
    startDemoRun();
  };

  const toggleSkill = (id: string) => {
    setSkills((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  };

  const handleModelSelect = (value: string) => {
    if (value === CUSTOM_MODEL_VALUE) {
      setCustomOpen(true);
      return;
    }
    setCustomOpen(false);
    setModelId(value);
  };

  const composerProps = {
    prompt,
    setPrompt,
    effort,
    setEffort,
    skills,
    toggleSkill,
    output,
    setOutput,
    modelId,
    customOpen,
    customModel,
    onModelSelect: handleModelSelect,
    onCustomModelChange: setCustomModel,
    onSubmit: handleSend,
    onSample: handleSample,
    hasKey: anyKey,
    containerRef: composerRef,
    textareaRef,
  };

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Logo onClick={handleLogoClick} />
          {view === 'home' ? (
            <nav className="site-nav" aria-label="Main">
              <a href="#layer">How it works</a>
              <a href="#outputs">Outputs</a>
              <a href="#skills">Skills</a>
              <a href="#lineup">Models</a>
            </nav>
          ) : (
            <span className="header-context">
              One ask · {run?.packet.name ?? 'your model'} · one answer
            </span>
          )}
          <div className="header-right">
            <button
              type="button"
              className={`key-pill ${anyKey ? 'connected' : ''}`}
              onClick={() => openKeyDialog()}
              title={anyKey ? 'Manage your AI keys' : 'Connect an AI key to run live asks'}
            >
              {anyKey ? (
                <>
                  <span className="status-dot" aria-hidden="true" /> AI connected
                </>
              ) : (
                <>
                  <KeyRound size={14} /> Connect AI
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {view === 'home' ? (
        <Landing
          composer={composerProps}
          skills={skills}
          toggleSkill={toggleSkill}
          scrollToComposer={scrollToComposer}
        />
      ) : run ? (
        <Studio
          run={run}
          elapsedMs={elapsedMs}
          hasKey={anyKey}
          onEdit={handleEditAsk}
          onRunAgain={handleRunAgain}
          onConnectKey={openKeyDialog}
        />
      ) : null}

      <KeyDialog
        open={keyDialog.open}
        provider={keyDialog.provider || activeProvider}
        keys={keys}
        serverKeys={serverKeys}
        pending={Boolean(keyDialog.pending)}
        onClose={() => setKeyDialog({ open: false })}
        onSelectProvider={handleProviderSelect}
        onSave={handleKeySave}
        onRemove={handleKeyRemove}
        onSample={handleSample}
      />
    </>
  );
}
