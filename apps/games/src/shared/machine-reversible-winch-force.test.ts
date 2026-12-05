import { describe, expect, it, vi } from 'vitest';
import { Circle, World } from 'planck';
import { PARTS } from './machine.ts';
import { reversibleWinchUpdater, type WinchDirection } from './machine-reversible-winch.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { winchMaximum } from './machine-winch-settings.ts';

describe('W03 reversible winch tension bounds', () => {
  it('never pushes a slack load and never applies motor force above its rating', () => {
    const world = new World();
    const anchor = world.createBody();
    const load = world.createDynamicBody({ position: { x: 0, y: 1 } });
    load.createFixture(new Circle(0.2), 1);
    const force = vi.spyOn(load, 'applyForceToCenter');
    let direction: WinchDirection = 1;
    const spec = PARTS.reversibleWinch.winch!;
    const update = reversibleWinchUpdater(anchor, load, spec, 160, () => direction);
    for (let tick = 0; tick < 600; tick++) update();
    expect(force).not.toHaveBeenCalled();
    direction = -1;
    for (let tick = 0; tick < 600; tick++) update();
    expect(force).not.toHaveBeenCalled();
    load.setPosition({ x: 0, y: 20 });
    for (let tick = 0; tick < 600; tick++) update();
    expect(force).toHaveBeenCalledTimes(600);
    for (const [value] of force.mock.calls) {
      expect(value.x).toBeCloseTo(0, 12);
      expect(value.y).toBe(-160);
    }
  });

  it('validates payout and direction capability without changing legacy hard cable lengths', () => {
    const part = PARTS.reversibleWinch;
    for (const payout of [0, -1, 441, NaN, Infinity]) {
      expect(physicalSpecError({ ...part, winch: { ...part.winch!, payout } })).toBe('winch.payout');
    }
    expect(physicalSpecError({ ...part, signal: undefined })).toBe('winch direction input');
    expect(winchMaximum(160, part.winch!)).toBe(340);
    expect(winchMaximum(400, part.winch!)).toBe(480);
    expect(winchMaximum(480, part.winch!)).toBe(480);
    expect(winchMaximum(160, PARTS.lightWinch.winch!)).toBe(160);
    expect(winchMaximum(160, PARTS.heavyWinch.winch!)).toBe(160);
  });
});
