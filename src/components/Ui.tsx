import type { CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Asterisk,
  BadgeCheck,
  Braces,
  Briefcase,
  Calculator,
  Clapperboard,
  Dices,
  FileText,
  Heart,
  Lightbulb,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Mail,
  Megaphone,
  MessageCircle,
  Orbit,
  Scale,
  Scissors,
  Search,
  ShieldCheck,
  Slash,
  Smile,
  Sparkles,
  Swords,
  Table2,
  Target,
  Terminal,
  TriangleAlert,
  Waves,
  Zap,
} from 'lucide-react';
import type { AiInfo, OutputInfo, SkillInfo } from '../types';

export function Logo({ onClick }: { onClick?: () => void }) {
  const content = (
    <>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path
            d="M16 3v26M3 16h26M7 7l18 18M25 7L7 25"
            stroke="currentColor"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="logo-word">
        oneask<span className="logo-dot">.</span>
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" className="logo" onClick={onClick} aria-label="OneAsk home">
        {content}
      </button>
    );
  }
  return <div className="logo">{content}</div>;
}

const AI_ICONS: Record<string, typeof Orbit> = {
  orbit: Orbit,
  burst: Asterisk,
  sparkles: Sparkles,
  search: Search,
  slash: Slash,
  waves: Waves,
};

export function AiMark({
  ai,
  size = 'sm',
}: {
  ai: Pick<AiInfo, 'id' | 'icon' | 'color' | 'tint'>;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const Icon = AI_ICONS[ai.icon] || Sparkles;
  const style = { '--mark': ai.color, '--tint': ai.tint } as CSSProperties;
  return (
    <span className={`ai-mark ai-mark-${size}`} style={style} aria-hidden="true">
      <Icon strokeWidth={2.4} />
    </span>
  );
}

const SKILL_ICONS: Record<string, typeof Heart> = {
  heart: Heart,
  scissors: Scissors,
  chat: MessageCircle,
  zap: Zap,
  lightbulb: Lightbulb,
  steps: ListOrdered,
  bullets: List,
  table: Table2,
  scale: Scale,
  target: Target,
  list: ListChecks,
  warning: TriangleAlert,
  calculator: Calculator,
  shield: ShieldCheck,
  badge: BadgeCheck,
  link: Link2,
  swords: Swords,
  dice: Dices,
  smile: Smile,
  briefcase: Briefcase,
  terminal: Terminal,
  clapper: Clapperboard,
  mail: Mail,
  megaphone: Megaphone,
  braces: Braces,
  file: FileText,
};

export function SkillIcon({ skill, size = 18 }: { skill: Pick<SkillInfo, 'icon'>; size?: number }) {
  const Icon = SKILL_ICONS[skill.icon] || Sparkles;
  return <Icon size={size} strokeWidth={2.2} aria-hidden="true" />;
}

export function OutputIcon({ output, size = 16 }: { output: Pick<OutputInfo, 'icon'>; size?: number }) {
  const Icon = SKILL_ICONS[output.icon] || Sparkles;
  return <Icon size={size} strokeWidth={2.2} aria-hidden="true" />;
}

export function MarkdownAnswer({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`md ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
