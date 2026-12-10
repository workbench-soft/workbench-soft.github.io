import { describe, expect, it } from 'vitest';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { fromAngles, snapQuat, toAngles, turn, wrap } from './rotation.ts';
import { spatialKey } from './keys.ts';
import { IDENTITY } from './types.ts';

const close = (a: readonly number[], b: readonly number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 6));

describe('spatial rotation', () => {
  it('round-trips yaw, pitch and roll through the quaternion', () => {
    const angles = { yaw: 45, pitch: -30, roll: 120 };
    expect(toAngles(fromAngles(angles))).toEqual(angles);
    expect(fromAngles({ yaw: 0, pitch: 0, roll: 0 })).toEqual(IDENTITY);
  });

  it('turns by 15° steps on each axis and lands on the grid', () => {
    let q = IDENTITY;
    for (let i = 0; i < 3; i++) q = turn(q, 'y', 15);
    q = turn(q, 'x', -15);
    q = turn(q, 'z', 15);
    expect(toAngles(q)).toEqual({ yaw: 45, pitch: -15, roll: 15 });
    expect(toAngles(turn(fromAngles({ yaw: 7, pitch: 0, roll: 0 }), 'y', 15))).toEqual({ yaw: 15, pitch: 0, roll: 0 });
  });

  it('keeps the exact angle when the step is off', () => {
    expect(toAngles(turn(IDENTITY, 'y', 1, true)).yaw).toBe(1);
    expect(toAngles(snapQuat(fromAngles({ yaw: 22, pitch: 8, roll: -38 })))).toEqual({ yaw: 15, pitch: 15, roll: -45 });
  });

  it('wraps angles into (-180, 180] and keeps w non-negative', () => {
    expect(wrap(190)).toBe(-170);
    expect(wrap(-180)).toBe(180);
    expect(turn(fromAngles({ yaw: 180, pitch: 0, roll: 0 }), 'y', 15)[3]).toBeGreaterThanOrEqual(0);
  });

  it('reads the S3D01 planar migration as a roll', () => {
    close(quatFromAngle(Math.PI / 2), fromAngles({ yaw: 0, pitch: 0, roll: 90 }));
    expect(toAngles(quatFromAngle(Math.PI / 6)).roll).toBeCloseTo(30, 6);
  });
});

const key = (k: string, mods: Partial<{ shiftKey: boolean; altKey: boolean }> = {}) =>
  spatialKey({ key: k, shiftKey: false, altKey: false, ...mods }, 16);

describe('spatial keys', () => {
  it('moves on the floor with arrows and lifts with Page Up', () => {
    expect(key('ArrowRight')).toEqual({ move: [16, 0, 0] });
    expect(key('ArrowUp')).toEqual({ move: [0, 0, -16] });
    expect(key('PageUp')).toEqual({ move: [0, -16, 0] });
    expect(key('PageDown', { altKey: true })).toEqual({ move: [0, 1, 0] });
  });

  it('turns about X, Y and Z with R, T and Y', () => {
    expect(key('r')).toEqual({ turn: 'x', degrees: 15, free: false });
    expect(key('T', { shiftKey: true })).toEqual({ turn: 'y', degrees: -15, free: false });
    expect(key('y', { altKey: true })).toEqual({ turn: 'z', degrees: 1, free: true });
    expect(key('q')).toBeNull();
  });
});
