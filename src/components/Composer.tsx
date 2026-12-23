import type { CSSProperties, KeyboardEvent, RefObject } from 'react';
import { ArrowUpRight, Check, ChevronDown, Plus } from 'lucide-react';
import { AI_FAMILIES, EFFORTS, EFFORT_IDS, MODEL_OPTIONS, OUTPUTS, SKILLS } from '../lib/engine';
import { PROMPT_CHIPS } from '../lib/demo';
import type { EffortId, ModelOption } from '../types';
import { AiMark, OutputIcon, SkillIcon } from './Ui';

export const CUSTOM_MODEL_VALUE = '__custom__';

const CUSTOM_MODEL_RE = /^[A-Za-z0-9][\w.-]*\/[\w.:-]+$/;

export interface ComposerProps {
  prompt: string;
  setPrompt: (value: string) => void;
  effort: EffortId;
  setEffort: (value: EffortId) => void;
  skills: string[];
  toggleSkill: (id: string) => void;
  output: string;
  setOutput: (value: string) => void;
  modelId: string;
  customOpen: boolean;
  customModel: string;
  onModelSelect: (value: string) => void;
  onCustomModelChange: (value: string) => void;
  onSubmit: () => void;
  onSample: () => void;
  hasKey: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

function groupByMaker(options: ModelOption[]) {
  const groups: { maker: string; options: ModelOption[] }[] = [];
  for (const option of options) {
    const group = groups.find((item) => item.maker === option.maker);
    if (group) group.options.push(option);
    else groups.push({ maker: option.maker, options: [option] });
  }
  return groups;
}

export function Composer({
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
  onModelSelect,
  onCustomModelChange,
  onSubmit,
  onSample,
  hasKey,
  containerRef,
  textareaRef,
}: ComposerProps) {
  const listed = MODEL_OPTIONS.find((option) => option.id === modelId) || MODEL_OPTIONS[0];
  const listedAi = AI_FAMILIES.find((ai) => ai.id === listed.aiId) || AI_FAMILIES[0];
  const groups = groupByMaker(MODEL_OPTIONS);
  const trimmedCustom = customModel.trim();
  const customValid = !customOpen || CUSTOM_MODEL_RE.test(trimmedCustom);
  const targetLabel = customOpen ? trimmedCustom || 'your model' : listed.label;
  const canSend = Boolean(prompt.trim()) && (customOpen ? Boolean(trimmedCustom) && customValid : true);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      if (canSend) onSubmit();
    }
  };

  return (
    <div className="composer-shell" ref={containerRef}>
      <div className="composer-card" id="composer">
        <span className="composer-sticker">ONE ASK → ONE MODEL</span>

        <div className="composer-top">
          <div className="composer-title">
            <span className="micro-label">YOUR ASK</span>
            <h2>Say it however you would say it.</h2>
          </div>
          <div className="effort-wrap">
            <div className="effort-control" role="group" aria-label="Effort level">
              {EFFORT_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={effort === id ? 'active' : ''}
                  onClick={() => setEffort(id)}
                  aria-pressed={effort === id}
                  title={EFFORTS[id].blurb}
                >
                  {EFFORTS[id].label}
                </button>
              ))}
            </div>
            <span className="effort-blurb">{EFFORTS[effort].blurb}</span>
          </div>
        </div>

        <textarea
          ref={textareaRef}
          className="ask-input"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Plan a 5-day trip to Lisbon for two people in May. We love food, walking and places locals actually go. Budget: €1,500 excluding flights."
          aria-label="Your ask"
          rows={4}
          maxLength={6000}
          spellCheck
        />

        <div className="example-row">
          <span>Try one:</span>
          {PROMPT_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              className="example-chip"
              onClick={() => {
                setPrompt(chip.prompt);
                textareaRef.current?.focus();
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="composer-block">
          <div className="block-head">
            <span className="micro-label">ADD SKILLS</span>
            <span className="muted">Built in · nothing to install</span>
          </div>
          <div className="skill-pills">
            {SKILLS.map((skill) => {
              const active = skills.includes(skill.id);
              return (
                <button
                  key={skill.id}
                  type="button"
                  className={`skill-pill ${active ? 'active' : ''}`}
                  onClick={() => toggleSkill(skill.id)}
                  aria-pressed={active}
                  title={skill.description}
                >
                  {active ? <Check size={13} strokeWidth={3} /> : <SkillIcon skill={skill} size={13} />}
                  {skill.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="composer-block">
          <div className="block-head">
            <span className="micro-label">WHAT YOU GET BACK</span>
            <span className="muted">Words, scripts, tables and more</span>
          </div>
          <div className="skill-pills output-pills" role="group" aria-label="Output type">
            {OUTPUTS.map((item) => {
              const active = output === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`skill-pill output-pill ${active ? 'active' : ''}`}
                  onClick={() => setOutput(item.id)}
                  aria-pressed={active}
                  title={item.description}
                >
                  {active ? <Check size={13} strokeWidth={3} /> : <OutputIcon output={item} size={13} />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="composer-block">
          <div className="block-head">
            <span className="micro-label">PICK ONE MODEL</span>
            <span className="muted">Only this model runs</span>
          </div>

          <div className="model-current">
            <AiMark ai={customOpen ? AI_FAMILIES[AI_FAMILIES.length - 1] : listedAi} size="xs" />
            <span>
              {customOpen ? (
                trimmedCustom ? (
                  <>
                    <strong>{trimmedCustom}</strong> · sent as one model
                  </>
                ) : (
                  'Paste any OpenRouter model ID below'
                )
              ) : (
                <>
                  <strong>{listed.label}</strong> · {listed.maker} · {listedAi.role}
                </>
              )}
            </span>
          </div>

          <div className="model-select-wrap">
            <select
              className="model-select"
              value={customOpen ? CUSTOM_MODEL_VALUE : listed.id}
              onChange={(event) => onModelSelect(event.target.value)}
              aria-label="AI model"
            >
              {groups.map((group) => (
                <optgroup key={group.maker} label={group.maker}>
                  {group.options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value={CUSTOM_MODEL_VALUE}>Other model ID…</option>
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>

          {customOpen && (
            <div className="model-custom">
              <input
                type="text"
                value={customModel}
                onChange={(event) => onCustomModelChange(event.target.value)}
                placeholder="maker/model-id, e.g. meta-llama/llama-3.3-70b-instruct"
                aria-label="Custom OpenRouter model ID"
                aria-invalid={Boolean(trimmedCustom) && !customValid}
                autoComplete="off"
                spellCheck={false}
                maxLength={140}
              />
              {trimmedCustom && !customValid ? (
                <p className="field-error">
                  Use the maker/model format, like openai/gpt-6.2-sol.
                </p>
              ) : (
                <p className="model-hint">
                  Any model ID from the OpenRouter catalogue. We shape the layer to match its maker.
                </p>
              )}
            </div>
          )}
        </div>

        <button type="button" className="send-btn" onClick={onSubmit} disabled={!canSend}>
          <span className="send-copy">
            <span className="send-label">Send to {targetLabel}</span>
            <span className="send-sub">Your ask + one model, one answer</span>
          </span>
          <span className="send-arrow" aria-hidden="true">
            <ArrowUpRight size={22} strokeWidth={2.6} />
          </span>
        </button>

        <p className="composer-footnote">
          {hasKey ? (
            <>
              Live run · one request to {targetLabel} on your own AI key.{' '}
              <button type="button" className="text-link" onClick={onSample}>
                Or watch a sample run
              </button>
            </>
          ) : (
            <>
              No key yet?{' '}
              <button type="button" className="text-link" onClick={onSample}>
                Watch a sample run →
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
