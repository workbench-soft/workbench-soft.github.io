import { compoundDimensions, fixtureSegment } from './machine-compound-geometry.ts';
import { payload, type PartSpec } from './machine-materials.ts';

function cylinder(name: string, diameter: number, density: number, friction: number, color: string): PartSpec {
  return {
    ...payload(name, diameter, diameter, color, false, density, 0.08),
    round: true,
    friction,
    detail: 'A solid cylinder that rolls on its rim and fits through gaps wider than its diameter.',
  };
}

function ring(name: string, radius: number, thickness: number, density: number, color: string): PartSpec {
  const points = Array.from({ length: 12 }, (_, index) => ({
    x: radius * Math.cos((index * Math.PI) / 6),
    y: radius * Math.sin((index * Math.PI) / 6),
  }));
  const fixtures = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    return fixtureSegment(point.x, point.y, next.x, next.y, thickness);
  });
  const { w, h } = compoundDimensions(fixtures);
  return {
    ...payload(name, w, h, color, false, density, 0.08),
    fixtures,
    detail: 'A twelve-sided rolling ring with an open centre that can fit around a narrow peg.',
  };
}

function offsetWeight(name: string, width: number, height: number, offset: number, color: string): PartSpec {
  return {
    ...payload(name, width, height, color, false, 2.2, 0.07),
    massOffsetX: offset,
    detail: 'The marked end carries more weight. Balance it near the mark or let the heavy end tip first.',
  };
}

export const PAYLOAD_VARIANTS = {
  brassCylinder: cylinder('Brass cylinder', 38, 2.8, 0.34, '#e6b963'),
  rubberCylinder: cylinder('Rubber cylinder', 52, 0.58, 0.9, '#e8a8bb'),
  steelRing: ring('Steel ring', 28, 8, 3.6, '#c8d5e4'),
  woodRing: ring('Wooden ring', 36, 10, 0.62, '#c89562'),
  offsetWeightLeft: offsetWeight('Left-heavy block', 72, 34, -16, '#c49bbb'),
  offsetWeightRight: offsetWeight('Right-heavy block', 86, 34, 22, '#a99bce'),
  smallBrassBall: {
    ...payload('Small brass ball', 24, 24, '#ebba63', true, 1),
    detail: 'A small brass sphere that passes through narrower gaps and carries less mass than the standard ball.',
  },
  largeWoodBall: {
    ...payload('Large wooden ball', 64, 64, '#c69965', true, 0.55, 0.22),
    friction: 0.55,
    detail: 'A larger wooden sphere that bridges wider gaps and carries more mass than the standard wooden ball.',
  },
} as const;
