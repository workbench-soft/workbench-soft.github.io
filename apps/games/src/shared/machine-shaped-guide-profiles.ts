import { compoundDimensions, fixtureSegment, type FixtureBox } from './machine-compound-geometry.ts';
import { structure, type PartSpec } from './machine-materials.ts';

const THICKNESS = 8;
type Point = readonly [x: number, y: number];

function path(points: readonly [Point, Point, ...Point[]]): FixtureBox[] {
  return points.slice(1).map(([x, y], index) => {
    const [beforeX, beforeY] = points[index];
    return fixtureSegment(beforeX, beforeY, x, y, THICKNESS);
  });
}

function guide(name: string, detail: string, color: string, fixtures: FixtureBox[]): PartSpec {
  const { w, h } = compoundDimensions(fixtures);
  return { ...structure(name, w, h, color, 0.35, 0.09), fixtures, detail };
}

export function chute(name: string, halfWidth: number, rise: number) {
  return guide(
    name,
    'A curved track that guides rolling cargo down to its low centre.',
    '#8bb9ce',
    path([
      [-halfWidth, -rise / 2],
      [-halfWidth * 0.67, rise * 0.17],
      [-halfWidth * 0.24, rise / 2],
      [halfWidth * 0.24, rise / 2],
      [halfWidth * 0.67, rise * 0.17],
      [halfWidth, -rise / 2],
    ]),
  );
}

export function funnel(name: string, mouth: number, throat: number, height: number) {
  return guide(name, 'Sloping walls steer falling cargo into the narrower opening below.', '#a2c6a5', [
    ...path([
      [-mouth / 2, -height / 2],
      [-throat / 2, height / 2],
    ]),
    ...path([
      [mouth / 2, -height / 2],
      [throat / 2, height / 2],
    ]),
  ]);
}

export function tunnel(name: string, length: number, clearance: number) {
  return guide(
    name,
    'Two parallel rails leave an open passage. Check the load against the inner clearance.',
    '#a6b5db',
    [
      ...path([
        [-length / 2, -clearance / 2],
        [length / 2, -clearance / 2],
      ]),
      ...path([
        [-length / 2, clearance / 2],
        [length / 2, clearance / 2],
      ]),
    ],
  );
}

export function corner(name: string, width: number, height: number) {
  return guide(
    name,
    'A floor and a stop wall form a rigid corner that catches or redirects cargo.',
    '#c5b4a0',
    path([
      [-width / 2, height / 2],
      [width / 2, height / 2],
      [width / 2, -height / 2],
    ]),
  );
}
