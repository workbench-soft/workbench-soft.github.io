import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { RunnerProfile } from '../shared/machine-runner-profile.ts';

function merged(pieces: BufferGeometry[]) {
  const result = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return result;
}

const spokes = (count: number, length: number, width: number, depth: number) =>
  Array.from({ length: count }, (_, i) =>
    new BoxGeometry(width, length, depth).translate(0, length / 2, 0).rotateZ((i * Math.PI * 2) / count),
  );
const ring = (radius: number, a: number) => [Math.cos(a) * radius, Math.sin(a) * radius, 0] as const;
const hub = (radius: number) => new CylinderGeometry(radius, radius, 6, 16).rotateX(Math.PI / 2);

// Relief on the round rotor of each G07 belt runner, turning with its shaft.
export function runnerGeometry(profile: RunnerProfile, w: number): BufferGeometry {
  switch (profile.mode) {
    case 'runner':
    case 'bump':
      return merged([
        hub(5),
        ...spokes(6, w * 0.4, 3, 3),
        new SphereGeometry(w * 0.12, 12, 8).translate(0, -w * 0.2, 4),
      ]);
    case 'treadmill':
      return merged(
        Array.from({ length: 12 }, (_, i) =>
          new BoxGeometry(4, 6, 10).rotateZ((i * Math.PI) / 6).translate(...ring(w * 0.44, (i * Math.PI) / 6)),
        ),
      );
    case 'windmill':
      return merged([hub(6), ...spokes(4, w * 0.46, w * 0.14, 2)]);
    case 'fan':
      return merged([hub(5), ...spokes(3, w * 0.38, w * 0.16, 2)]);
    case 'crank':
      return merged([new BoxGeometry(w * 0.42, 6, 5).translate(w * 0.21, 0, 3), hub(4).translate(w * 0.42, 0, 6)]);
    case 'generator':
      return merged([hub(w * 0.2), new BoxGeometry(w * 0.44, w * 0.3, 8).translate(0, 0, 4)]);
  }
}
