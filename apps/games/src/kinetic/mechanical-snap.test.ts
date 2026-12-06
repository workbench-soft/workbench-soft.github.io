import { describe, expect, it } from 'vitest';
import { PARTS, type Part } from '../shared/machine.ts';
import { validSpacing } from '../shared/machine-transmission-rules.ts';
import { snapMechanical } from './mechanical-snap.ts';

const gear = (id: string, x: number, y = 100): Part => ({ id, kind: 'gearSmall', x, y, a: 0 });

describe('Mechanical placement snapping', () => {
  it('uses exact gear spacing before grid alignment, with a locked part as an anchor', () => {
    const anchor = gear('fixed-anchor', 100);
    const moving = { ...gear('moving', 180), kind: 'gearLarge' as const };
    const result = snapMechanical(moving, [anchor], 48);
    expect(result).toEqual({ x: 172, y: 100, target: anchor.id, type: 'gear' });
    expect(validSpacing({ ...moving, ...result }, anchor)).toBe(true);
    expect(snapMechanical(moving, [], 48)).toEqual({ x: 192, y: 96 });
  });

  it('preserves the approach direction and handles negative coordinates', () => {
    const anchor = gear('anchor', -100, -100);
    const moving = gear('moving', -141, -141);
    const result = snapMechanical(moving, [anchor], 0);
    expect(result.x).toBeCloseTo(-100 - 48 / Math.sqrt(2));
    expect(result.y).toBeCloseTo(result.x);
    expect(validSpacing({ ...moving, ...result }, anchor)).toBe(true);
  });

  it('ignores self, belt drives, nonmechanical parts and targets outside the catch distance', () => {
    const moving = gear('moving', 155);
    for (const anchor of [
      moving,
      { ...gear('belt', 100), kind: 'pulleySmall' as const },
      { ...gear('ball', 100), kind: 'ball' as const },
      gear('far', 300),
    ])
      expect(snapMechanical(moving, [anchor], 0)).toEqual({ x: 155, y: 100 });
  });

  it('uses stable target identity to break equally close ties', () => {
    const moving = { ...gear('moving', 0, 0), kind: 'gearLarge' as const };
    const anchors = [gear('b', -80, 0), gear('a', 80, 0)];
    const expected = { x: 8, y: 0, target: 'a', type: 'gear' };
    expect(snapMechanical(moving, anchors, 0)).toEqual(expected);
    expect(snapMechanical(moving, anchors.toReversed(), 0)).toEqual(expected);
  });

  it.each([0, Math.PI / 2, Math.PI, -0.63])('aligns a pinion or moving rack at angle %s', (angle) => {
    const rack: Part = { id: 'rack', kind: 'rackRail', x: 100, y: 100, a: angle };
    const offset = (PARTS.rackRail.h + PARTS.gearSmall.w) / 2;
    const moving = gear('pinion', 100 - (offset + 8) * Math.sin(angle), 100 + (offset + 8) * Math.cos(angle));
    const pinion = snapMechanical(moving, [rack], 24);
    expect(pinion.target).toBe(rack.id);
    expect(pinion.type).toBe('rack');
    expect(validSpacing({ ...moving, ...pinion }, rack)).toBe(true);
    expect(Math.hypot(pinion.x - rack.x, pinion.y - rack.y)).toBeCloseTo(offset);
    const shiftedRack = snapMechanical(rack, [moving], 24);
    expect(shiftedRack.target).toBe(moving.id);
    expect(validSpacing({ ...rack, ...shiftedRack }, moving)).toBe(true);
  });

  it('snaps near rack ends without allowing an unusable pinion position', () => {
    const rack: Part = { id: 'rack', kind: 'rackRail', x: 100, y: 100, a: 0 };
    const moving = gear('pinion', 161, 140);
    const result = snapMechanical(moving, [rack], 0);
    expect(result).toMatchObject({ y: 134, target: 'rack', type: 'rack' });
    expect(result.x).toBeCloseTo(155, 6);
    expect(snapMechanical({ ...moving, x: 180 }, [rack], 0)).toEqual({ x: 180, y: 140 });
  });

  it('keeps rotated endpoints within the authoritative reach despite floating point error', () => {
    for (let i = 0; i < 1000; i++) {
      const angle = (i / 997) * Math.PI * 2;
      const rack: Part = { id: 'rack', kind: 'rackRail', x: 500, y: 500, a: angle };
      const pinion = gear(
        'pinion',
        500 + 61 * Math.cos(angle) - 40 * Math.sin(angle),
        500 + 61 * Math.sin(angle) + 40 * Math.cos(angle),
      );
      const result = snapMechanical(pinion, [rack], 0);
      expect(result.target).toBe('rack');
      expect(validSpacing({ ...pinion, ...result }, rack)).toBe(true);
      const movedRack = snapMechanical(rack, [pinion], 0);
      expect(movedRack.target).toBe('pinion');
      expect(validSpacing({ ...rack, ...movedRack }, pinion)).toBe(true);
    }
  });
});
