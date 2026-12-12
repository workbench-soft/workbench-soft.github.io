import { describe, expect, it } from 'vitest';
import { cutawayEye, occluders } from './depth-cues.ts';
import { aimCamera, makeCamera } from './views.ts';
import { IDENTITY, type Vec3 } from './types.ts';
import type { Solid } from './solid.ts';

const target: Vec3 = [1800, 300, 600];
const cases = [
  { view: 'front', axis: 2, delta: 1000 },
  { view: 'top', axis: 1, delta: -1000 },
  { view: 'side', axis: 0, delta: 1000 },
] as const;
function solid(id: string, center: Vec3): Solid {
  return { id, center, half: [8, 8, 8], q: IDENTITY };
}

describe('Orthographic spatial cutaway alignment', () => {
  it.each(cases)('$view cuts the aligned obstacle rather than the perspective impostor', ({ view, axis, delta }) => {
    const camera = makeCamera(view);
    aimCamera(camera, { view, width: 800, height: 600, scale: 0.1, target: [0, 0, 0], yaw: 0, pitch: 0 });
    const eye: Vec3 = [camera.position.x, -camera.position.y, camera.position.z];
    const aligned: [number, number, number] = [...target];
    aligned[axis] += delta;
    const fraction = (aligned[axis] - eye[axis]) / (target[axis] - eye[axis]);
    const wrong = [
      eye[0] + (target[0] - eye[0]) * fraction,
      eye[1] + (target[1] - eye[1]) * fraction,
      eye[2] + (target[2] - eye[2]) * fraction,
    ] as const;
    const behind: [number, number, number] = [...target];
    behind[axis] -= delta;
    const bodies = [solid('aligned', aligned), solid('wrong', wrong), solid('behind', behind), solid('focus', target)];
    const skip = new Set(['focus']);
    expect(occluders(eye, target, bodies, skip)).toEqual(['wrong']);
    expect(occluders(cutawayEye(eye, target, view), target, bodies, skip)).toEqual(['aligned']);
  });

  it('preserves the real perspective eye and leaves the eye unchanged without a target', () => {
    const eye: Vec3 = [100, -200, 300];
    expect(cutawayEye(eye, target, 'perspective')).toBe(eye);
    expect(cutawayEye(eye, undefined, 'front')).toBe(eye);
  });
});
