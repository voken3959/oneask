import {
  AI_FAMILIES as rawFamilies,
  DEFAULT_EFFORT as rawDefaultEffort,
  DEFAULT_SKILLS as rawDefaultSkills,
  EFFORTS as rawEfforts,
  MODEL_OPTIONS as rawModelOptions,
  SKILLS as rawSkills,
  describeAsk as rawDescribeAsk,
} from '../../shared/catalog.js';
import type { AiInfo, EffortId, EffortInfo, ModelOption, Packet, SkillInfo } from '../types';

export const AI_FAMILIES = rawFamilies as AiInfo[];
export const AI_LINEUP = AI_FAMILIES.filter((ai) => ai.id !== 'custom');
export const MODEL_OPTIONS = rawModelOptions as ModelOption[];
export const DEFAULT_MODEL = MODEL_OPTIONS[0]?.id || '';
export const DEFAULT_EFFORT = rawDefaultEffort as EffortId;
export const SKILLS = rawSkills as SkillInfo[];
export const EFFORTS = rawEfforts as Record<EffortId, EffortInfo>;
export const DEFAULT_SKILLS = rawDefaultSkills as string[];
export const EFFORT_IDS: EffortId[] = ['quick', 'balanced', 'max'];

export function describeAsk(
  request: string,
  options: { model: string; aiId?: string; effort?: EffortId; skills?: string[] },
): Packet {
  return rawDescribeAsk(request, options) as Packet;
}
