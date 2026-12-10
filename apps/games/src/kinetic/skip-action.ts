import type { EditorState } from './state.ts';
import { skipMission } from './campaign-skips.ts';
import { nextMission } from './campaign-navigation.ts';
import { chooseLevel } from './actions.ts';
import { runBlocked } from './run-control-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { mapCopy } from './map-copy.ts';

/** Skip for now: keep the mission open on the map and move the room to the next curated mission. */
export function skipCurrentMission(s: EditorState): boolean {
  if (!s.connected || s.member?.role === 'viewer' || runBlocked(s) || s.won) return false;
  if (!skipMission(s.level)) return false;
  updateFeedback('notice', mapCopy().skipDone);
  const next = nextMission(s.level);
  if (next !== s.level) chooseLevel(s, next);
  return true;
}
