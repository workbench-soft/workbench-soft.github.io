import { describe, expect, it } from 'vitest';
import { readFramePose, spatialPoseTail, type FramePose } from './machine-space-frame.ts';
import type { Body } from './machine.ts';

const body = (extra: Partial<Body>): Body =>
  ({ id: 'p', kind: 'ball', x: 1, y: 2, a: 0.5, vx: 0, vy: 0, spin: 0, ...extra }) as Body;

describe('spatial frame poses (S3D06)', () => {
  it('keeps planar poses at four fields', () => {
    expect(spatialPoseTail(body({}))).toEqual([]);
  });

  it('round-trips z to 1/16 px and the quaternion to int16', () => {
    const q: [number, number, number, number] = [0.1, -0.2, 0.3, Math.sqrt(1 - 0.14)];
    const pose = ['p', 1, 2, 0.5, ...spatialPoseTail(body({ z: 123.4567, q }))] as FramePose;
    const read = readFramePose(pose);
    expect(Math.abs(read.z! - 123.4567)).toBeLessThanOrEqual(1 / 32);
    read.q!.forEach((c, i) => expect(Math.abs(c - q[i]!)).toBeLessThan(1e-4));
  });
});
