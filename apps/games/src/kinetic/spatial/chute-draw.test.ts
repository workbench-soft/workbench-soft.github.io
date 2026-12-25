import { Ray, Vector3 } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Part } from '../../shared/machine.ts';
import { chuteThrough } from '../../shared/walled3d/missions-c.ts';
import { drawing, drawingStatus } from '../drawn-path-draft.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { armPlacement } from '../placement-draft.ts';
import { placedCommand, placementState } from '../placement-test-support.ts';
import { addChutePoint, finishChute, hoverChute, removeLastPoint } from './chute-draw.ts';
import { pickPart, updateGhost } from './pick.ts';
import { spatialSession } from './session.ts';

vi.mock('../feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('../inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('../placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));

function drawState(parts: Part[] = []) {
  const s = placementState();
  const current = new Map(parts.map((part) => [part.id, part]));
  Object.assign(s, { gridStep: 10, level: -1, design: { space: 'spatial', parts, links: [] }, current });
  armPlacement(s, 'drawnChute');
  return s;
}
/** A look straight down at (x, z). */
const down = (x: number, z: number) => new Ray(new Vector3(x, -900, z), new Vector3(0, 1, 0));
const at = (s: ReturnType<typeof drawState>, x: number, y: number, z: number) => {
  spatialSession(s).gridY = y;
  addChutePoint(s, down(x, z));
};

describe('drawing a chute', () => {
  beforeEach(() => vi.mocked(updateFeedback).mockClear());

  it('adds points on the build height and puts one part down', () => {
    const s = drawState();
    expect(drawingStatus(s)).toContain('first point');
    at(s, 102, 206, 0);
    at(s, 480, 276, 0);
    at(s, 480, 356, -260);
    expect(drawing(s).points).toEqual([[100, 200, 0], [480, 270, 0], [480, 350, -260]]); // prettier-ignore
    expect(drawingStatus(s)).toContain('3');
    expect(updateFeedback).toHaveBeenLastCalledWith('notice', drawingStatus(s));
    expect(s.send).not.toHaveBeenCalled();
    expect(finishChute(s)).toBe(true);
    const { path, kind } = placedCommand(s).part;
    expect([kind, path]).toEqual(['drawnChute', [[0, 0, 0], [380, 70, 0], [380, 150, -260]]]); // prettier-ignore
    expect(drawing(s).points).toEqual([]);
    expect(finishChute(s)).toBeUndefined();
  });

  it('previews the next point without adding it', () => {
    const s = drawState();
    at(s, 100, 206, 0);
    hoverChute(s, down(300, 0));
    expect(spatialSession(s).ghost?.solid.mesh).toBeDefined();
    expect(drawing(s).points).toHaveLength(1);
  });

  it('refuses a bend that is too tight and a track through another part', () => {
    const s = drawState([{ id: 'post', kind: 'crate', x: 300, y: 200, z: 0, a: 0, q: [0, 0, 0, 1] }]);
    at(s, 100, 206, 0);
    at(s, 500, 206, 0);
    expect(drawing(s).points).toHaveLength(1);
    expect(spatialSession(s).refusal?.id).toBe('post');
    at(s, 200, 206, 0);
    at(s, 200, 206, 60);
    expect(updateFeedback).toHaveBeenLastCalledWith('notice', expect.stringContaining('too tight'));
    expect(drawing(s).points).toHaveLength(2);
  });

  it('takes the last point back on Backspace or a second press on it', () => {
    const s = drawState();
    at(s, 100, 206, 0);
    at(s, 300, 206, 0);
    at(s, 302, 206, 2);
    expect(drawing(s).points).toHaveLength(1);
    expect(finishChute(s)).toBe(false);
    expect(removeLastPoint(s)).toBe(true);
    expect(removeLastPoint(s)).toBe(false);
  });

  it('is picked by its surface and seats a ball on its track', () => {
    const chute = chuteThrough('chute', [[100, 200, 0], [480, 270, 0], [480, 350, -260]]); // prettier-ignore
    const s = drawState([chute]);
    expect(pickPart(s, down(200, 10))).toBe('chute');
    expect(pickPart(s, down(250, -200))).toBeNull();
    armPlacement(s, 'ball');
    const ghost = updateGhost(s, down(203, 14))!;
    expect(ghost.center[2]).toBeCloseTo(0);
    expect([ghost.reason, ghost.refusal]).toEqual(['', null]);
  });
});
