import { resultCopy } from './result-copy.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { curatedMission } from '../shared/machine-curated-campaign.ts';
import { nextMission } from './campaign-navigation.ts';
import type { EditorState } from './state.ts';
import { runBlocked } from './run-control-state.ts';

type VictoryState = Pick<EditorState, 'level' | 'won' | 'connected' | 'member'>;

export function victoryModel(s: VictoryState) {
  if (!s.won) return null;
  const next = nextMission(s.level);
  return {
    level: s.level,
    title: getLevel(s.level)?.title ?? resultCopy().complete,
    par: curatedMission(s.level)?.par,
    next,
    hasNext: next !== s.level,
    canReplay: s.connected && s.member?.role !== 'viewer' && !runBlocked(s),
    canAdvance: s.connected && s.member?.role !== 'viewer' && !runBlocked(s) && next !== s.level,
  };
}

export type VictoryModel = NonNullable<ReturnType<typeof victoryModel>>;
