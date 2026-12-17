import { describe, expect, it } from 'vitest';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { groupState } from './group-test-support.ts';
import type { EditorState } from './state.ts';
import { fitMissionOnEntry } from './mission-entry-fit.ts';
import { workbenchBounds } from './workbench-bounds.ts';

const region = { left: 0, top: 100, right: 390, bottom: 540 };
function level(s: EditorState, id: number) {
  s.level = id;
  s.design = levelBlueprint(id);
  s.current.clear();
  for (const part of s.design.parts) s.current.set(part.id, { ...part });
}
function fixture() {
  const s = groupState();
  Object.assign(s, { width: 390, height: 650, scale: 0.2, ox: 0, oy: 0 });
  level(s, 0);
  return s;
}

describe('Compact mission entry framing', () => {
  it('fits the initial mission and preserves manual zoom during later snapshots', () => {
    const s = fixture();
    expect(fitMissionOnEntry(s, true, region)).toBe(true);
    expect(s.scale).toBeGreaterThan(0.2);
    const b = workbenchBounds(s)!;
    expect(b.left * s.scale + s.ox).toBeGreaterThanOrEqual(region.left);
    expect(b.right * s.scale + s.ox).toBeLessThanOrEqual(region.right);
    expect(b.top * s.scale + s.oy).toBeGreaterThanOrEqual(region.top);
    expect(b.bottom * s.scale + s.oy).toBeLessThanOrEqual(region.bottom);
    s.scale = 2;
    expect(fitMissionOnEntry(s, true, region)).toBe(false);
    expect(s.scale).toBe(2);
    level(s, 1);
    expect(fitMissionOnEntry(s, true, region)).toBe(true);
  });
  it('frames a new participant on joining a paused mission and preserves their zoom on Edit', () => {
    const s = fixture();
    s.phase = 'paused';
    s.runControl = { runId: 'attempt', switchRevision: 0 };
    expect(fitMissionOnEntry(s, true, region)).toBe(true);
    s.scale = 2;
    s.phase = 'edit';
    s.runControl = undefined;
    expect(fitMissionOnEntry(s, true, region)).toBe(false);
    expect(s.scale).toBe(2);
  });
  it('waits for the measured board and skips desktop or free workshop', () => {
    const s = fixture();
    s.width = 1;
    expect(fitMissionOnEntry(s, true, region)).toBe(false);
    s.width = 390;
    expect(fitMissionOnEntry(s, true, region)).toBe(true);
    const desktop = fixture();
    expect(fitMissionOnEntry(desktop, false, region)).toBe(false);
    expect(desktop.scale).toBe(0.2);
    const sandbox = fixture();
    sandbox.level = -1;
    expect(fitMissionOnEntry(sandbox, true, region)).toBe(false);
  });
});
