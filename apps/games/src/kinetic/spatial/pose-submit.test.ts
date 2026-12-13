import { describe, expect, it, vi } from 'vitest';
import { groupState } from '../group-test-support.ts';
import { rememberSaveStatus } from '../save-status-state.ts';
import { selectOnly } from '../selection-state.ts';
import { commitPose } from './commit.ts';
import { applySpatialPose } from './pose-submit.ts';
import { IDENTITY } from './types.ts';

vi.mock('./commit.ts', () => ({
  commitPose: vi.fn<typeof import('./commit.ts').commitPose>(() => true),
}));

const pose = { x: 100, y: 100, z: 48, q: IDENTITY };
function state() {
  const s = groupState();
  s.design.space = 'spatial';
  selectOnly(s, 'a');
  rememberSaveStatus(s, 'saved');
  vi.mocked(commitPose).mockClear();
  return s;
}

describe('Spatial pose submission', () => {
  it('waits for the durable edit acknowledgement before another field can be sent', () => {
    const s = state();
    const base = s.design.parts[0];
    rememberSaveStatus(s, 'saving');
    expect(applySpatialPose(s, base, pose)).toBe(false);
    expect(commitPose).not.toHaveBeenCalled();
    rememberSaveStatus(s, 'saved');
    expect(applySpatialPose(s, base, pose)).toBe(true);
    expect(commitPose).toHaveBeenCalledExactlyOnceWith(s, base, { ...base, ...pose, a: 0 });
  });

  it('rejects stale poses and selections instead of overwriting newer room changes', () => {
    const s = state();
    const base = { ...s.design.parts[0] };
    s.design.parts[0] = { ...base, z: 12 };
    expect(applySpatialPose(s, base, pose)).toBe(false);
    selectOnly(s, 'b');
    expect(applySpatialPose(s, s.design.parts[0], pose)).toBe(false);
    expect(commitPose).not.toHaveBeenCalled();
  });

  it('protects offline and read-only rooms', () => {
    const s = state();
    const base = s.design.parts[0];
    s.connected = false;
    expect(applySpatialPose(s, base, pose)).toBe(false);
    s.connected = true;
    s.member = { ...s.member!, role: 'viewer' };
    expect(applySpatialPose(s, base, pose)).toBe(false);
    expect(commitPose).not.toHaveBeenCalled();
  });
});
