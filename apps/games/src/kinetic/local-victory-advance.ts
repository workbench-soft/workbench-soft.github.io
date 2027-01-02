import { nextMission } from './campaign-navigation.ts';
import { localRoom } from './local-route.ts';
import type { EditorState } from './state.ts';

export function localVictoryAdvance(s: Pick<EditorState, 'room' | 'phase' | 'won' | 'level'>, level: unknown) {
  return localRoom(s.room) && s.phase === 'victory' && s.won && level !== s.level && level === nextMission(s.level);
}
