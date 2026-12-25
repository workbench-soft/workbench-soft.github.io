import { describe, expect, it } from 'vitest';
import type { Level } from './machine-level-types.ts';
import type { Part } from './machine.ts';
import { quatFromAngle } from './machine-space.ts';
import { seatedSocket, snapToSocket } from './machine-terrain-sockets.ts';

const level = (space?: Level['space'], a?: number): Level => ({
  title: 'Niche',
  description: 'A niche without its own quaternion.',
  budget: 1,
  parts: [],
  goals: [],
  space,
  sockets: [{ id: 'niche', x: 380, y: 320, z: space && -200, a, accepts: ['runnerWheel'] }],
});
const wheel: Part = { id: 'wheel', kind: 'runnerWheel', x: 386, y: 318, a: 0 };

describe('W17 CH05 niches of a spatial mission', () => {
  it('seat a part in depth and turn, not only in the drawing plane', () => {
    const tilted: Part = { ...wheel, z: -193, q: [Math.sin(0.04), 0, 0, Math.cos(0.04)] };
    const seated = snapToSocket(level('spatial'), tilted, []);
    expect(seated).toMatchObject({ x: 380, y: 320, z: -200, q: [0, 0, 0, 1] });
    expect(seatedSocket(level('spatial'), seated)?.id).toBe('niche');
    expect(seatedSocket(level('spatial'), { ...seated, q: tilted.q })).toBeUndefined();
    expect(snapToSocket(level('spatial', 0.5), tilted, []).q).toEqual(quatFromAngle(0.5));
  });

  it('leave the pose of a planar part flat', () => {
    expect(snapToSocket(level(), wheel, [])).toEqual({ ...wheel, x: 380, y: 320 });
  });
});
