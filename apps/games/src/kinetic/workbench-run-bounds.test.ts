import { describe, expect, it } from 'vitest';
import type { MachinePhase } from '../shared/machine-phase.ts';
import type { Part } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { fitCamera, sceneBounds } from './viewport-fit.ts';
import { needsWorkbenchFit, sceneOutsideView, workbenchBounds } from './workbench-bounds.ts';

const ball: Part = { id: 'ball', kind: 'ball', x: 230, y: 115, a: 0 };
const beam: Part = { id: 'beam', kind: 'beam', x: 820, y: 500, a: Math.PI / 2 };

function view() {
  return {
    current: new Map([[ball.id, ball]]),
    design: { parts: [ball], links: [] },
    phase: 'edit' as MachinePhase,
    selected: ball.id,
    selectedIds: new Set([ball.id]),
    level: 0,
    orbit: false,
    yaw: 0.32,
    pitch: 0.38,
    width: 400,
    height: 300,
    scale: 1,
    ox: 0,
    oy: 0,
  };
}

describe('Initial mechanism framing during simulation', () => {
  it.each(['running', 'paused', 'victory', 'timeout'] as const)(
    'fits the initial mechanism during %s, including in orbit',
    (phase) => {
      for (const orbit of [false, true]) {
        const s = { ...view(), phase, orbit, level: -1, design: { parts: [ball, beam], links: [] } };
        const fallen = { ...ball, x: -4000, y: 7500 };
        s.current.set(ball.id, fallen);
        s.current.set(beam.id, { ...beam, x: 3500, y: -2000, a: 0 });
        const bounds = sceneBounds([ball, beam], [], orbit ? s : undefined);
        expect(workbenchBounds(s)).toEqual(bounds);
        Object.assign(s, fitCamera(bounds, s.width, s.height));
        expect(needsWorkbenchFit(s)).toBe(false);
        expect(sceneOutsideView(sceneBounds([fallen], [], orbit ? s : undefined), s)).toBe(true);
        expect(workbenchBounds(s, true)).toEqual(sceneBounds([fallen], [], orbit ? s : undefined));
      }
    },
  );

  it('fits a recovered run even when initial parts are no longer rendered', () => {
    const s = { ...view(), phase: 'paused' as const, level: 0 };
    s.current.clear();
    expect(workbenchBounds(s)).toEqual(sceneBounds([ball], getLevel(0)!.goals));
    expect(workbenchBounds(s, true)).toBeUndefined();
  });

  it('continues to frame the edited pose before it is committed', () => {
    const s = { ...view(), level: -1 };
    const moved = { ...ball, x: 900, y: 700 };
    s.current.set(ball.id, moved);
    expect(workbenchBounds(s)).toEqual(sceneBounds([moved]));
  });
});
