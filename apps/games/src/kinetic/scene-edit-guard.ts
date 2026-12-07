import type { EditorState } from './state.ts';
import { runBlocked } from './run-control-state.ts';

type State = Pick<EditorState, 'connected' | 'running' | 'member'> & Partial<Pick<EditorState, 'phase'>>;
export function canEditScene(s: State) {
  return s.connected && !s.running && (!s.phase || s.phase === 'edit') && s.member?.role !== 'viewer' && !runBlocked(s);
}
