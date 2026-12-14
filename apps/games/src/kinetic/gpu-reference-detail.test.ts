import { describe, expect, it } from 'vitest';
import { PARTS } from '../shared/machine.ts';
import { bodyGeometry } from './gpu-model-geometry.ts';
import { detailGeometry } from './gpu-part-detail.ts';

function bounds(kind: 'domino' | 'timber' | 'andGate') {
  const geometry = detailGeometry(kind);
  if (!geometry) throw new Error('Missing reference detail: ' + kind);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const result = { min: box.min.clone(), max: box.max.clone() };
  geometry.dispose();
  return result;
}

function maxRadiusAtZ(geometry: ReturnType<typeof bodyGeometry>, z: number) {
  const points = geometry.getAttribute('position');
  let radius = 0;
  for (let i = 0; i < points.count; i++) {
    if (Math.abs(points.getZ(i) - z) < 0.001)
      radius = Math.max(radius, Math.hypot(points.getX(i), points.getY(i)));
  }
  return radius;
}

describe('WebGL reference details', () => {
  it('keeps the domino groove and both end marks on the front face', () => {
    const box = bounds('domino');
    expect(box.min.x).toBeLessThan(-PARTS.domino.w * 0.25);
    expect(box.max.x).toBeGreaterThan(PARTS.domino.w * 0.25);
    expect(box.min.y).toBeLessThan(-PARTS.domino.h * 0.25);
    expect(box.max.y).toBeGreaterThan(PARTS.domino.h * 0.25);
    expect(box.max.z).toBeLessThan(0);
  });

  it('renders two dark bolt heads at the timber track ends', () => {
    const box = bounds('timber');
    expect(box.min.x).toBeLessThan(-66);
    expect(box.max.x).toBeGreaterThan(66);
  });

  it('raises both AND gate terminals above the face', () => {
    const box = bounds('andGate');
    expect(box.min.x).toBeLessThan(-28);
    expect(box.max.x).toBeGreaterThan(28);
    expect(box.max.z).toBeGreaterThan(4.8);
  });

  it('preserves the pulley V profile around its rim', () => {
    const geometry = bodyGeometry('pulleyLarge', 'high');
    expect(maxRadiusAtZ(geometry, 0)).toBeLessThan(maxRadiusAtZ(geometry, 4.5));
    geometry.dispose();
  });
});
