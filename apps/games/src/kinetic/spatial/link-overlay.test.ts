import { describe, expect, it } from 'vitest';
import type { Link, Part } from '../../shared/machine.ts';
import { graphics } from '../reference-detail-test-context.ts';
import type { EditorState } from '../state.ts';
import { paintSpatialHoists } from './hoist-strands.ts';
import { paintSpatialLinks } from './link-overlay.ts';
import { aimCamera, makeCamera } from './views.ts';

const size = { width: 800, height: 600 };
const part = (id: string, kind: Part['kind'], x: number, z: number): Part => ({ id, kind, x, y: 0, z, a: 0 });
const parts = [part('anchor', 'ropeAnchor', 0, 0), part('ball', 'ball', 0, 100), part('plank', 'plank', 200, 0)];

function paint(links: Partial<Link>[], hidden: string[] = [], phase = 'edit', more: Part[] = []) {
  const { g, fake } = graphics();
  const camera = makeCamera('top');
  aimCamera(camera, { ...size, view: 'top', target: [0, 0, 0], scale: 1, yaw: 0, pitch: 0 });
  const state = { g, ...size, phase, selected: '', signals: new Set(), design: { links } } as unknown as EditorState;
  for (const paintAll of [paintSpatialLinks, paintSpatialHoists])
    paintAll(state, camera, [...parts, ...more], new Set(hidden));
  return fake;
}

describe('ropes, springs and wires in the 3D view', () => {
  it('draws a rope at the true depth of its ends', () => {
    const fake = paint([{ id: 'r', from: 'anchor', to: 'ball', type: 'rope', length: 100 }]);
    expect(fake.moveTo.mock.calls[0]?.map(Math.round)).toEqual([400, 300]);
    expect(fake.quadraticCurveTo.mock.calls[0]?.slice(2).map(Math.round)).toEqual([400, 400]);
  });

  it('ties a rope to the near end of a plank', () => {
    const fake = paint([{ id: 'r', from: 'anchor', to: 'plank', type: 'rope', length: 200 }]);
    expect(fake.quadraticCurveTo.mock.calls[0]?.[2]).toBeCloseTo(500);
  });

  it('warns of a rope that is too short, and drops a cut one during a run', () => {
    const short = { id: 'r', from: 'anchor', to: 'plank', type: 'rope' as const, length: 120 };
    expect(paint([short]).setLineDash).toHaveBeenCalledWith([5, 4]);
    expect(paint([short], [], 'running').stroke).not.toHaveBeenCalled();
  });

  it('draws an air hose in the colour of its pressure', () => {
    const tank = part('tank', 'airCompressor', -100, 0);
    const hoses = (from: string) =>
      paint([{ id: 'h', from, to: 'plank', type: 'hose', length: 100 }], [], 'edit', [tank]);
    expect(hoses('tank').strokeStyle).toBe('#45c9e3');
    expect(hoses('anchor').strokeStyle).toBe('#71899c');
  });

  it('hangs a load on both strands of a double lift, from the port of a block turned into depth', () => {
    const block = { ...part('block', 'ratioLift', -200, 0), q: [0, -Math.SQRT1_2, 0, Math.SQRT1_2] as Part['q'] };
    const fake = paint([{ id: 'h', from: 'block', to: 'ball', type: 'hoistRight', length: 200 }], [], 'edit', [block]);
    expect(fake.moveTo.mock.calls.map((at) => at.map(Math.round))).toEqual([
      [200, 346],
      [200, 350],
    ]);
  });

  it('leaves out other links and the links of parts the cut hides', () => {
    expect(paint([{ id: 'b', from: 'anchor', to: 'ball', type: 'belt', length: 0 }]).stroke).not.toHaveBeenCalled();
    const wire = { id: 'w', from: 'anchor', to: 'ball', type: 'wire' as const, length: 0 };
    expect(paint([wire], ['ball']).stroke).not.toHaveBeenCalled();
    expect(paint([wire]).setLineDash).toHaveBeenCalledWith([6, 3]);
  });
});
