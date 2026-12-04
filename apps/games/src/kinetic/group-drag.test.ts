import { describe, expect, it, vi } from 'vitest';
import { beginGroupDrag, moveGroupDrag, restoreGroupDrag } from './group-drag.ts';
import { finish, cancelPointers } from './pointer-edit.ts';
import { groupState } from './group-test-support.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));

describe('Atomic group pointer previews', () => {
  it('uses one snapped displacement and one envelope with untouched original bases', () => {
    const s = groupState();
    const before = structuredClone(s.design);
    s.gridStep = 24;
    expect(beginGroupDrag(s, 'a', { x: 100, y: 100 })).toBe(true);
    moveGroupDrag(s, { x: 125, y: 114 });
    expect(s.current.get('a')?.x).toBe(120);
    expect(s.current.get('b')?.x).toBe(176);
    expect(s.current.get('b')?.y).toBe(120);
    expect(s.design).toEqual(before);
    finish(s, true);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'translate-parts',
      bases: before.parts.slice(0, 2),
      dx: 20,
      dy: 20,
    });
    expect(s.current.get('c')).toEqual(before.parts[2]);
    expect(s.design.links).toEqual(before.links);
    expect(s.drag).toBeNull();
  });

  it('restores every selected pose on cancel, refused enqueue, disconnect or simulation change', () => {
    for (const reason of ['cancel', 'refused', 'offline', 'running', 'paused', 'capability']) {
      const s = groupState(reason !== 'refused');
      beginGroupDrag(s, 'b', { x: 156, y: 100 });
      moveGroupDrag(s, { x: 200, y: 150 });
      if (reason === 'offline') s.connected = false;
      if (reason === 'running') s.running = true;
      if (reason === 'paused') s.phase = 'paused';
      if (reason === 'capability') s.revision!.editCapabilities = [];
      if (reason === 'cancel') cancelPointers(s);
      else finish(s, true);
      expect([...s.current.values()]).toEqual(s.design.parts);
      expect(s.drag).toBeNull();
      expect(s.send).toHaveBeenCalledTimes(reason === 'refused' ? 1 : 0);
    }
  });

  it('preserves a preview through unrelated snapshots and cancels it when any base changes', () => {
    const s = groupState();
    beginGroupDrag(s, 'a', { x: 100, y: 100 });
    moveGroupDrag(s, { x: 110, y: 120 });
    s.design.parts[2].x += 10;
    for (const part of s.design.parts) s.current.set(part.id, { ...part });
    expect(restoreGroupDrag(s, false)).toBe(true);
    expect(s.current.get('b')?.x).toBe(166);
    s.design.parts[1].a += 1;
    for (const part of s.design.parts) s.current.set(part.id, { ...part });
    expect(restoreGroupDrag(s, false)).toBe(true);
    expect([...s.current.values()]).toEqual(s.design.parts);
    finish(s, true);
    expect(s.send).not.toHaveBeenCalled();
    expect(s.drag).toBeNull();
  });

  it('never resurrects a deleted group member', () => {
    const s = groupState();
    beginGroupDrag(s, 'a', { x: 100, y: 100 });
    moveGroupDrag(s, { x: 110, y: 120 });
    s.design.parts = s.design.parts.filter((p) => p.id !== 'b');
    s.current.clear();
    for (const part of s.design.parts) s.current.set(part.id, { ...part });
    restoreGroupDrag(s, false);
    finish(s, true);
    expect(s.current.has('b')).toBe(false);
    expect(s.current.get('a')?.x).toBe(100);
    expect(s.send).not.toHaveBeenCalled();
  });
});
