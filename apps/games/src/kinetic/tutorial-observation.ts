import type { EditorState } from './state.ts';
import { readSaveStatus } from './save-status-state.ts';
import type { TutorialObservation } from './tutorial-types.ts';

export function tutorialCommitted(s: EditorState) {
  return s.connected && ['saved', 'local-saved'].includes(readSaveStatus(s) ?? '');
}

export function tutorialCanLeave(s: EditorState) {
  return (
    s.connected &&
    ['saved', 'local-saved', 'viewer'].includes(readSaveStatus(s) ?? '') &&
    s.phase !== 'running' &&
    s.activePointer === null
  );
}

export function tutorialAvailability(s: EditorState) {
  if (!s.connected) return 'offline';
  if (s.level !== -1) return 'wrongLevel';
  if (!tutorialCommitted(s)) return 'pending';
  return 'ready';
}

export function tutorialObservation(s: EditorState, invitationRoom?: string): TutorialObservation {
  return {
    room: s.room,
    connected: s.connected,
    committed: tutorialCommitted(s),
    level: s.level,
    phase: s.phase,
    design: s.design,
    placement: s.placement,
    signals: s.signals,
    invitationRoom,
  };
}
