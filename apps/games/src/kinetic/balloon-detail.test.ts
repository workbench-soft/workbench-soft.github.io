import { describe, expect, it } from 'vitest';
import { selectionDetails } from './selection-model.ts';
import { detailGeometry } from './gpu-part-detail.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

describe('Balloon presentation', () => {
  it('shows the lift, drag and force limit in the inspector', () => {
    const details = selectionDetails(part('balloon', 'balloon', 400, 300));
    expect(details?.name).toBe('Balloon');
    expect(details?.movement).toContain('12 N lift');
    expect(details?.movement).toContain('2 N/(m/s) drag');
    expect(details?.movement).toContain('24 N force limit');
  });

  it('renders a finite knot and string below the balloon in the GPU model', () => {
    const detail = detailGeometry('balloon')!;
    detail.computeBoundingBox();
    expect(detail.boundingBox!.min.y).toBeLessThan(-55);
    expect(detail.boundingBox!.max.y).toBeLessThan(-25);
    expect(Array.from(detail.getAttribute('position').array).every(Number.isFinite)).toBe(true);
    detail.dispose();
  });
});
