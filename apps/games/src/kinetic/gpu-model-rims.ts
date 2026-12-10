import { revolve } from './gpu-model-shapes.ts';

/** A pulley rim with a V groove that a belt visibly sits in. */
export function groovedPulley(radius: number, depth: number, radial: number) {
  const d = depth / 2;
  const groove = Math.min(6, radius * 0.25);
  return revolve(
    [
      [0, -d],
      [radius - 1.5, -d],
      [radius, -d + 1.5],
      [radius, -d + 3],
      [radius - groove, 0],
      [radius, d - 3],
      [radius, d - 1.5],
      [radius - 1.5, d],
      [0, d],
    ],
    radial,
  );
}

/** A tyre with a rounded tread around a recessed hub. */
export function tyredWheel(radius: number, depth: number, radial: number) {
  const d = depth / 2;
  const tread: [number, number][] = [];
  for (let i = 0; i <= 6; i++) {
    const t = -Math.PI / 2 + (i * Math.PI) / 6;
    tread.push([radius - d + Math.cos(t) * d, Math.sin(t) * d]);
  }
  return revolve([[0, -d + 2], [radius - d - 2, -d + 2], ...tread, [radius - d - 2, d - 2], [0, d - 2]], radial);
}

/** Two fastener points 9 px in from both ends of a slab, along its long axis. */
export function endPoints(length: number, axis: 'x' | 'y'): [number, number][] {
  const end = length / 2 - 9;
  return axis === 'x'
    ? [
        [-end, 0],
        [end, 0],
      ]
    : [
        [0, end],
        [0, -end],
      ];
}
