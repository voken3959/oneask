import { useMemo, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Plus, X } from 'lucide-react';
import { AI_LINEUP, SKILLS, buildPacket } from '../lib/engine';
import { SAMPLE_PROMPT } from '../lib/demo';
import { copyText } from '../lib/client';
import type { AiInfo } from '../types';
import { AiMark, SkillIcon } from './Ui';
import { Composer, type ComposerProps } from './Composer';

interface LandingProps {
  composer: ComposerProps;
  skills: string[];
  toggleSkill: (id: string) => void;
  scrollToComposer: () => void;
}

function modelNames(ai: AiInfo) {
  return [...new Set([ai.modelLabels.quick, ai.modelLabels.balanced, ai.modelLabels.max])].join(' · ');
}

export function Landing({ composer, skills, toggleSkill, scrollToComposer }: LandingProps) {
  const [activeAiId, setActiveAiId] = useState('claude');
  const [copied, setCopied] = useState(false);
  const activeAi = AI_LINEUP.find((ai) => ai.id === activeAiId) || AI_LINEUP[0];
  const activePacket = useMemo(
    () =>
      buildPacket(SAMPLE_PROMPT, {
        model: activeAi.models.balanced,
        aiId: activeAi.id,
        effort: 'balanced',
        skills: ['human', 'concise'],
      }),
    [activeAi],
  );

  const copyLayer = async () => {
    const ok = await copyText(activePacket.fullPrompt);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const humanSkill = SKILLS[0];
  const humanActive = skills.includes(humanSkill.id);

  return (
    <main>
      <section className="hero" id="top">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              THE PROMPT LAYER FOR YOUR AI
            </span>
            <h1 className="hero-title">
              <span>Ask once.</span>
              <span>
                Get the <em>best.</em>
              </span>
            </h1>
            <p className="hero-sub">
              Pick the AI you rate most. Type your ask the way you would tell a friend. We add a
              layer built for that model, send it once with your own key, and hand you the finished
              answer.
            </p>

            <ul className="hero-facts">
              <li>
                <Check size={15} strokeWidth={3} /> One AI model per ask, your pick
              </li>
              <li>
                <Check size={15} strokeWidth={3} /> 8 built-in skills, zero installs
              </li>
              <li>
                <Check size={15} strokeWidth={3} /> Runs on your OpenRouter key and credits
              </li>
            </ul>

            <div className="hero-line">
              <span className="avatar-stack" aria-hidden="true">
                {AI_LINEUP.map((ai) => (
                  <AiMark key={ai.id} ai={ai} size="sm" />
                ))}
              </span>
              <span>
                <strong>Pick one. Send once.</strong> Read one strong answer.
              </span>
            </div>
          </div>

          <Composer {...composer} />
        </div>
      </section>

      <section className="proof-strip" aria-label="OneAsk at a glance">
        <div className="wrap proof-grid">
          <div className="proof-cell">
            <span className="proof-num">1</span>
            <span className="proof-label">model of your choice, per ask</span>
          </div>
          <div className="proof-cell">
            <span className="proof-num">1</span>
            <span className="proof-label">ask, written once your way</span>
          </div>
          <div className="proof-cell">
            <span className="proof-num">8</span>
            <span className="proof-label">skills built in, nothing to install</span>
          </div>
          <div className="proof-cell">
            <span className="proof-num">0</span>
            <span className="proof-label">tabs to juggle or copy-paste</span>
          </div>
        </div>
      </section>

      <section className="section layer-section" id="layer">
        <div className="wrap layer-grid">
          <div className="layer-intro">
            <span className="eyebrow on-dark">
              <span className="eyebrow-dot" />
              THE PROMPT LAYER
            </span>
            <h2>
              You say it once. We say it right to <em>your AI.</em>
            </h2>
            <p className="section-sub on-dark">
              Nothing is rewritten or hidden. Your words go in untouched. On top, we add a short
              instruction layer built for the model you picked. Here is exactly what goes out.
            </p>

            <ol className="layer-points">
              <li>
                <span>1</span>
                <div>
                  <strong>Your ask stays word for word.</strong>
                  <p>Write it badly, briefly or in a rush. It rides underneath the layer exactly as typed.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>We add a layer for your model.</strong>
                  <p>Its strengths, your task, your effort level and the skills you picked, written as clear instructions.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>One send to one model.</strong>
                  <p>Your ask and its layer go straight to the model you picked, using your key. You read the answer, not a pile of tabs.</p>
                </div>
              </li>
            </ol>
          </div>

          <div className="layer-stage">
            <div className="layer-tabs" role="tablist" aria-label="Choose an AI prompt layer">
              {AI_LINEUP.map((ai) => (
                <button
                  key={ai.id}
                  type="button"
                  role="tab"
                  aria-selected={ai.id === activeAiId}
                  className={ai.id === activeAiId ? 'layer-tab active' : 'layer-tab'}
                  onClick={() => {
                    setActiveAiId(ai.id);
                    setCopied(false);
                  }}
                >
                  <AiMark ai={ai} size="xs" />
                  {ai.name}
                </button>
              ))}
            </div>

            <article className="layer-card" role="tabpanel">
              <div className="layer-card-head">
                <div>
                  <span className="micro-label on-dark">PROMPT FOR {activeAi.name.toUpperCase()}</span>
                  <h3>The ask, plus our layer.</h3>
                </div>
                <span className="layer-model">{activePacket.modelLabel}</span>
              </div>

              <div className="layer-said">
                <span className="pair-label">YOU SAID</span>
                <blockquote>{activePacket.original}</blockquote>
              </div>

              <div className="layer-join" aria-hidden="true">
                <span className="join-plus">
                  <Plus size={15} strokeWidth={3} />
                </span>
                <span className="join-line" />
                <span className="join-text">THEN WE ADDED THIS ON TOP</span>
              </div>

              <div className="layer-added">
                <span className="pair-label accent">+ WE ADDED ON TOP</span>
                <div className="layer-text">
                  {activePacket.added.split('\n').map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>
              </div>

              <div className="layer-foot">
                <span className="layer-keep">
                  <Check size={14} strokeWidth={3} /> Your words stay intact
                </span>
                <button type="button" className="layer-copy-btn" onClick={copyLayer}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy full prompt'}
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section skills-section" id="skills">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                BUILT-IN SKILLS
              </span>
              <h2>
                Skills that make your answer <em>better.</em>
              </h2>
            </div>
            <div>
              <p className="section-sub">
                Flip them on. We write them into the layer sent to your model. No installs, no
                plugins, no prompt engineering. <strong>{skills.length} on</strong> for your next
                ask.
              </p>
              <button type="button" className="text-link skills-jump" onClick={scrollToComposer}>
                Back to your ask ↑
              </button>
            </div>
          </div>

          <div className="skills-bento">
            <article className={`skill-card skill-feature ${humanActive ? 'is-active' : ''}`}>
              <div className="skill-top">
                <span className="skill-icon big">
                  <SkillIcon skill={humanSkill} size={24} />
                </span>
                <span className="skill-flag">Start here</span>
              </div>
              <h3>{humanSkill.label}</h3>
              <p className="skill-desc">
                {humanSkill.description} It strips the tell-tale phrases, the em dashes and the fake
                enthusiasm that make an answer read like a machine wrote it.
              </p>

              <div className="human-demo">
                <div className="demo-box before">
                  <span className="demo-label">
                    <X size={12} strokeWidth={3} /> Generic AI
                  </span>
                  <p>
                    &ldquo;In today&apos;s fast-paced world, it&apos;s important to delve into the
                    vibrant tapestry of Lisbon&apos;s food scene — not just a meal, but a
                    journey.&rdquo;
                  </p>
                </div>
                <div className="demo-box after">
                  <span className="demo-label">
                    <Check size={12} strokeWidth={3} /> With Sound human
                  </span>
                  <p>
                    &ldquo;Eat where the receipts are in Portuguese. Order the daily special at a
                    tasca in Alfama and skip any menu with photos.&rdquo;
                  </p>
                </div>
              </div>

              <button
                type="button"
                className={`skill-add ${humanActive ? 'active' : ''}`}
                onClick={() => toggleSkill(humanSkill.id)}
                aria-pressed={humanActive}
              >
                {humanActive ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={3} />}
                {humanActive ? 'Added to your ask' : 'Add to your ask'}
              </button>
            </article>

            {SKILLS.slice(1).map((skill, index) => {
              const active = skills.includes(skill.id);
              return (
                <article
                  key={skill.id}
                  className={`skill-card ${index >= 4 ? 'wide' : ''} ${active ? 'is-active' : ''}`}
                >
                  <div className="skill-top">
                    <span className="skill-icon">
                      <SkillIcon skill={skill} size={18} />
                    </span>
                    <button
                      type="button"
                      className={`skill-add small ${active ? 'active' : ''}`}
                      onClick={() => toggleSkill(skill.id)}
                      aria-pressed={active}
                      aria-label={`${active ? 'Remove' : 'Add'} ${skill.label}`}
                    >
                      {active ? <Check size={13} strokeWidth={3} /> : <Plus size={13} strokeWidth={3} />}
                      {active ? 'Added' : 'Add'}
                    </button>
                  </div>
                  <h3>{skill.label}</h3>
                  <p>{skill.description}</p>
                </article>
              );
            })}
          </div>

          <div className="skills-foot">
            <span>Every skill is a line in the layer. Nothing to install, ever.</span>
            <button type="button" className="text-link" onClick={scrollToComposer}>
              Back to your ask ↑
            </button>
          </div>
        </div>
      </section>

      <section className="section lineup-section" id="lineup">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                THE MODELS
              </span>
              <h2>
                Pick your heavy hitter. <em>One per ask.</em>
              </h2>
            </div>
            <p className="section-sub">
              Use the model you already trust. Six leading makers are on tap, and each one gets a
              layer written for how it works best. One pick, one request, one answer.
            </p>
          </div>

          <div className="lineup-grid">
            {AI_LINEUP.map((ai, index) => (
              <article key={ai.id} className="line-card">
                <div className="line-card-top">
                  <span className="line-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="line-maker">{ai.maker}</span>
                </div>
                <div className="line-ai">
                  <AiMark ai={ai} size="lg" />
                  <div>
                    <h3>{ai.name}</h3>
                    <span className="line-role">{ai.role}</span>
                  </div>
                </div>
                <p className="line-tagline">{ai.tagline}</p>
                <div className="line-best">
                  <span className="micro-label">REACH FOR IT WHEN</span>
                  <p>{ai.bestFor}</p>
                </div>
                <div className="line-model">
                  <span>Models</span>
                  <strong>{modelNames(ai)}</strong>
                </div>
              </article>
            ))}
          </div>

          <p className="lineup-foot">
            Every model runs through OpenRouter with your own key. Pick a listed model in the
            composer, or paste any other OpenRouter model ID. Model names live in one shared file,
            so newer ones take one edit to add.
          </p>
        </div>
      </section>

      <section className="section faster-section" id="faster">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                FASTER BY DESIGN
              </span>
              <h2>
                Less tab hopping. <em>More done.</em>
              </h2>
            </div>
            <p className="section-sub">
              You type once, pick your model, press once, and read one answer. The prompt work
              happens on our side, not in your afternoon.
            </p>
          </div>

          <div className="faster-grid">
            <article className="faster-card without">
              <div className="faster-head">
                <span className="faster-icon">
                  <X size={20} strokeWidth={2.8} />
                </span>
                <div>
                  <span className="micro-label">THE OLD WAY</span>
                  <h3>Ask an AI by hand</h3>
                </div>
              </div>
              <ol>
                <li>Open your AI of choice in a tab.</li>
                <li>Retype your ask, or paste it raw and hope.</li>
                <li>Get a flat answer, then re-prompt it with the missing detail.</li>
                <li>Wait, read, re-prompt, wait again.</li>
                <li>Copy the result out and tidy it up yourself.</li>
              </ol>
            </article>

            <article className="faster-card with">
              <div className="faster-head">
                <span className="faster-icon accent">
                  <ArrowUpRight size={20} strokeWidth={2.8} />
                </span>
                <div>
                  <span className="micro-label on-dark">THE ONEASK WAY</span>
                  <h3>Ask once, read the answer</h3>
                </div>
              </div>
              <ol>
                <li>
                  <strong>Type your ask once</strong>, in your own words.
                </li>
                <li>
                  Flip on skills like <em>Sound human</em> or <em>Cite sources</em>.
                </li>
                <li>
                  Pick the model you want and press send. It gets its own <strong>tailored layer</strong> and one request.
                </li>
                <li>Read the answer. Copy it, or run it again with one click.</li>
              </ol>
            </article>
          </div>

          <p className="faster-quote">
            You spend your time reading <em>one good answer</em>, not hunting for it.
          </p>
        </div>
      </section>

      <section className="final-cta">
        <div className="wrap final-inner">
          <span className="eyebrow on-dark">
            <span className="eyebrow-dot" /> YOUR TURN
          </span>
          <h2>
            Your next good answer
            <br />
            is <em>one ask</em> away.
          </h2>
          <p>Type it like you would tell a friend. Pick your model. We will take it from there.</p>
          <button type="button" className="btn btn-accent btn-big" onClick={scrollToComposer}>
            Start your ask <ArrowUp size={18} strokeWidth={2.6} />
          </button>
        </div>

        <div className="wrap final-foot">
          <span>
            <strong>oneask.</strong> Ask once. Get the best.
          </span>
          <span>Live runs powered by OpenRouter · your key, your model · 2026</span>
        </div>
      </section>
    </main>
  );
}
