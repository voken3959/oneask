import {
  AI_FAMILIES as rawFamilies,
  DEFAULT_EFFORT as rawDefaultEffort,
  DEFAULT_OUTPUT as rawDefaultOutput,
  DEFAULT_SKILLS as rawDefaultSkills,
  EFFORTS as rawEfforts,
  MODEL_OPTIONS as rawModelOptions,
  OUTPUTS as rawOutputs,
  PROVIDERS as rawProviders,
  PROVIDER_IDS as rawProviderIds,
  SKILLS as rawSkills,
  describeAsk as rawDescribeAsk,
  resolveModel as rawResolveModel,
} from '../../shared/catalog.js';
import type {
  AiInfo,
  EffortId,
  EffortInfo,
  ModelOption,
  OutputInfo,
  Packet,
  ProviderInfo,
  SkillInfo,
} from '../types';

export const AI_FAMILIES = rawFamilies as AiInfo[];
export const AI_LINEUP = AI_FAMILIES.filter((ai) => ai.id !== 'custom');
export const MODEL_OPTIONS = rawModelOptions as ModelOption[];
export const DEFAULT_MODEL = MODEL_OPTIONS[0]?.id || '';
export const DEFAULT_EFFORT = rawDefaultEffort as EffortId;
export const DEFAULT_OUTPUT = rawDefaultOutput as string;
export const SKILLS = rawSkills as SkillInfo[];
export const OUTPUTS = rawOutputs as OutputInfo[];
export const EFFORTS = rawEfforts as Record<EffortId, EffortInfo>;
export const PROVIDERS = rawProviders as Record<string, ProviderInfo>;
export const PROVIDER_IDS = rawProviderIds as string[];
export const DEFAULT_SKILLS = rawDefaultSkills as string[];
export const EFFORT_IDS: EffortId[] = ['quick', 'balanced', 'max'];

export function describeAsk(
  request: string,
  options: { model: string; aiId?: string; effort?: EffortId; skills?: string[]; output?: string },
): Packet {
  return rawDescribeAsk(request, options) as Packet;
}

export function providerForModel(model: string): string {
  const resolved = rawResolveModel({ model } as { model: string }) as { provider?: string };
  return resolved.provider || 'openrouter';
}
