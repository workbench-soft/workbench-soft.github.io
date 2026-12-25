import { vi } from 'vitest';
import { SPATIAL_TRANSLATE_CAPABILITY } from '../../shared/machine-translate.ts';
import { groupState } from '../group-test-support.ts';
import type { EditorState } from '../state.ts';
import { captureSpatialGroup, previewSpatialGroup } from './group-drag.ts';
import { beginPress } from './pointer-begin.ts';
import { bindSpatialPointers } from './pointer.ts';
import type { SpatialRuntime } from './runtime.ts';
import { spatialSession } from './session.ts';

export const page = '<main><canvas tabindex="0" role="img" aria-label="Machine board"></canvas></main>';
export const board = () => document.querySelector('canvas')!;

/** A 3D board with a group of parts selected. The suite mocks beginPress, so each touch grabs that group. */
export function bindBoard(): EditorState {
  const s = groupState();
  s.design.space = 'spatial';
  s.revision = { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts', SPATIAL_TRANSLATE_CAPABILITY] };
  board().setPointerCapture = vi.fn<(id: number) => void>();
  Object.assign(s, { board: board() });
  const [base] = s.design.parts;
  vi.mocked(beginPress).mockImplementation((state, _runtime, e) =>
    captureSpatialGroup(state, { mode: 'move', pointer: e.pointerId, base: base!, grab: [0, 0, 0], moved: false }),
  );
  bindSpatialPointers(s, {} as SpatialRuntime);
  return s;
}

export function pointer(type: string, pointerId: number) {
  const event = new Event(type, { cancelable: true });
  Object.assign(event, { pointerId, pointerType: 'touch', clientX: 100, clientY: 100 });
  board().dispatchEvent(event);
}

export function start(s: EditorState, id: number) {
  pointer('pointerdown', id);
  const { drag } = spatialSession(s);
  if (drag?.mode !== 'move') throw new Error('Expected a spatial group drag');
  previewSpatialGroup(s, drag, { ...s.design.parts[0]!, z: 48 });
}
