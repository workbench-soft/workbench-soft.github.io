import { afterEach, expect, it, vi } from 'vitest';
import type { EditorState } from '../state.ts';
import { bindSpatialPointers } from './pointer.ts';
import type { SpatialRuntime } from './runtime.ts';
import { spatialSession } from './session.ts';
import { decodeSpatialView, SPATIAL_VIEW_KEY } from './view-store.ts';

vi.mock('./mode.ts', () => ({ isSpatial: () => true }));
vi.mock('./pointer-begin.ts', () => ({ beginPress: () => null }));
afterEach(() => vi.unstubAllGlobals());

it('remembers a view turned with two fingers', () => {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  };
  vi.stubGlobal('window', Object.assign(new EventTarget(), { localStorage }));
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('screen', {});
  const board = Object.assign(new EventTarget(), { focus() {}, setPointerCapture() {} });
  const s = { board, invalidate() {} } as unknown as EditorState;
  bindSpatialPointers(s, { aimed: () => ({}) } as unknown as SpatialRuntime);
  const send = (type: string, pointerId: number, clientX: number) =>
    board.dispatchEvent(Object.assign(new Event(type), { pointerId, clientX, clientY: 100, pointerType: 'touch' }));

  send('pointerdown', 1, 100);
  send('pointerdown', 2, 200);
  for (const shift of [20, 40, 60]) {
    send('pointermove', 1, 100 + shift);
    send('pointermove', 2, 200 + shift);
  }
  const { yaw } = spatialSession(s);
  expect(yaw).not.toBe(decodeSpatialView(null).yaw);
  send('pointerup', 1, 160);
  send('pointerup', 2, 260);
  expect(decodeSpatialView(saved.get(SPATIAL_VIEW_KEY) ?? null).yaw).toBeCloseTo(yaw);
});
