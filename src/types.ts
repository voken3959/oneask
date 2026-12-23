export type EffortId = 'quick' | 'balanced' | 'max';

export interface AiInfo {
  id: string;
  name: string;
  maker: string;
  icon: string;
  color: string;
  tint: string;
  role: string;
  tagline: string;
  bestFor: string;
  models: Record<EffortId, string>;
  modelLabels: Record<EffortId, string>;
}

export interface ModelOption {
  id: string;
  label: string;
  maker: string;
  aiId: string;
  provider: string;
}

export interface SkillInfo {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export interface OutputInfo {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export interface ProviderInfo {
  id: string;
  name: string;
  keyLabel: string;
  keyHint: string;
  keysUrl: string;
  blurb: string;
}

export interface EffortInfo {
  id: EffortId;
  label: string;
  blurb: string;
  maxTokens: number;
}

export interface AskConfig {
  prompt: string;
  effort: EffortId;
  skills: string[];
  model: string;
  aiId: string;
  output: string;
}

// Safe summary of an ask for the UI. The added instructions never reach the browser.
export interface Packet {
  aiId: string;
  name: string;
  maker: string;
  model: string;
  modelLabel: string;
  provider: string;
  providerModel: string;
  original: string;
  effort: EffortId;
  skills: string[];
  output: string;
}

export type ResultStatus = 'queued' | 'thinking' | 'answering' | 'done' | 'error';

export interface ResultState {
  status: ResultStatus;
  text: string;
  ms?: number;
  error?: string;
  errorCode?: string;
  citations?: string[];
}

export type RunPhase = 'running' | 'done' | 'failed';

export interface RunState {
  config: AskConfig;
  sample: boolean;
  packet: Packet;
  result: ResultState;
  phase: RunPhase;
  startedAt: number;
  endedAt?: number;
  error?: { message: string; code?: string };
}

export type StreamEvent =
  | { type: 'start'; packet: Packet; effort: EffortId }
  | { type: 'status'; status: 'thinking' | 'answering' }
  | { type: 'delta'; text: string }
  | { type: 'done'; text: string; ms: number; citations?: string[] }
  | { type: 'error'; code?: string; error: string; ms?: number }
  | { type: 'failed'; code?: string; message: string };

export interface KeyDialogState {
  open: boolean;
  provider?: string;
  pending?: AskConfig;
}

export interface ConfigResponse {
  serverKey: boolean;
  providers: Record<string, boolean>;
  modelCount: number;
  skillCount: number;
  outputCount: number;
}
