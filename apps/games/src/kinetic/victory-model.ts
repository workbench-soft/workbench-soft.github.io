import { getLevel } from '../shared/machine-levels.ts';
import { nextMission } from './campaign-navigation.ts';
import type { EditorState } from './state.ts';

type VictoryState = Pick<EditorState, 'level' | 'won' | 'connected' | 'member'>;

export function victoryModel(s: VictoryState) {
  if (!s.won) return null;
  const next = nextMission(s.level);
  return {
    title: getLevel(s.level)?.title ?? 'Mission complete',
    next,
    hasNext: next !== s.level,
    canReplay: s.connected && s.member?.role !== 'viewer',
    canAdvance: s.connected && s.member?.role !== 'viewer' && next !== s.level,
  };
}

export type VictoryModel = NonNullable<ReturnType<typeof victoryModel>>;
