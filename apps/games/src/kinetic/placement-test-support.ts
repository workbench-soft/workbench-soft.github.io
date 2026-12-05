import { vi } from 'vitest';
import { groupState } from './group-test-support.ts';
import { armPlacement, changePlacementAngle, placementDraft } from './placement-draft.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import type { EditorState } from './state.ts';
import type { Part } from '../shared/machine.ts';

export function placementState(sent = true) {
  const s = groupState(sent);
  Object.assign(s, {
    room: 'placement-workshop',
    placement: null,
    tool: 'select',
    activePointer: null,
    yaw: 0.32,
    pitch: 0.38,
  });
  Object.assign(s.board, {
    width: 960,
    height: 620,
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 960, bottom: 620, width: 960, height: 620 }),
    setPointerCapture: vi.fn<() => void>(),
    focus: vi.fn<() => void>(),
  });
  armPlacement(s, 'ramp');
  rememberSaveStatus(s, 'saved');
  return s;
}

export const setPlacementAngle = (s: EditorState, text: string) =>
  changePlacementAngle(s, placementDraft(s).generation, text);
export const placedCommand = (s: EditorState) => vi.mocked(s.send).mock.calls.at(-1)![0] as { t: 'put'; part: Part };
