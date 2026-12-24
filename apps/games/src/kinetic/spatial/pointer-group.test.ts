// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { SPATIAL_TRANSLATE_CAPABILITY } from '../../shared/machine-translate.ts';
import { groupState } from '../group-test-support.ts';
import { captureSpatialGroup, previewSpatialGroup } from './group-drag.ts';
import { beginPress } from './pointer-begin.ts';
import { bindSpatialPointers } from './pointer.ts';
import type { SpatialRuntime } from './runtime.ts';
import { spatialSession } from './session.ts';

vi.mock('./pointer-begin.ts', () => ({
  beginPress: vi.fn<typeof import('./pointer-begin.ts').beginPress>(),
}));

it('second touch and lost capture cancel the group; only its owning pointer commits', () => {
  const s = groupState();
  s.design.space = 'spatial';
  const editCapabilities = ['translate-parts', SPATIAL_TRANSLATE_CAPABILITY];
  s.revision = { rev: 5, editProtocol: 1, editCapabilities };
  const board = document.body.appendChild(document.createElement('canvas'));
  board.tabIndex = 0;
  board.setPointerCapture = vi.fn<(id: number) => void>();
  Object.assign(s, { board });
  const base = s.design.parts[0];
  vi.mocked(beginPress).mockImplementation((state, _runtime, e) => {
    return captureSpatialGroup(state, {
      mode: 'move',
      pointer: e.pointerId,
      base,
      grab: [0, 0, 0],
      moved: false,
    });
  });
  bindSpatialPointers(s, {} as SpatialRuntime);
  const session = spatialSession(s);
  const pointer = (type: string, pointerId: number) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { pointerId, pointerType: 'touch', clientX: 100, clientY: 100 });
    board.dispatchEvent(event);
  };
  const start = (id: number) => {
    pointer('pointerdown', id);
    const drag = session.drag;
    if (drag?.mode !== 'move') throw new Error('Expected a spatial group drag');
    previewSpatialGroup(s, drag, { ...base, z: 48 });
  };

  start(1);
  // Escape, undo and the other shortcuts work only while the board has the focus.
  expect(document.activeElement).toBe(board);
  pointer('pointerdown', 2);
  expect(session.drag).toBeNull();
  pointer('pointerup', 1);
  pointer('pointerup', 2);
  expect(s.send).not.toHaveBeenCalled();

  start(3);
  pointer('pointerup', 4);
  expect(session.drag?.pointer).toBe(3);
  expect(s.send).not.toHaveBeenCalled();
  pointer('pointerup', 3);
  expect(s.send).toHaveBeenCalledTimes(1);
  expect(session.drag).toBeNull();

  start(5);
  pointer('lostpointercapture', 5);
  pointer('pointerup', 5);
  expect(session.drag).toBeNull();
  expect(s.send).toHaveBeenCalledTimes(1);
});
