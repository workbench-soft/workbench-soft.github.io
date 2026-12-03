import { describe, expect, it } from 'vitest';
import { selectionDetails } from './selection-model.ts';
import { detailGeometry } from './gpu-part-detail.ts';
import { FIELD_PARTS } from '../shared/machine-field-catalog.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const variants = Object.keys(FIELD_PARTS) as (keyof typeof FIELD_PARTS)[];

describe('Field variant presentation', () => {
  it.each(variants)('shows the actual physical parameters and has 3D detail (%s)', (kind) => {
    const profile = fieldProfile(kind)!;
    const details = selectionDetails(part('field', kind, 100, 100))!;
    expect(details.movement).toContain(profile.range * 40 + ' px range');
    expect(details.movement).toContain(profile.strength + ' N max force');
    const geometry = detailGeometry(kind);
    expect(geometry?.getAttribute('position').count).toBeGreaterThan(0);
    geometry?.dispose();
  });

  it('distinguishes material targets and cone widths', () => {
    const movement = (kind: keyof typeof FIELD_PARTS) => selectionDetails(part('field', kind, 0, 0))?.movement;
    expect(movement('steelMagnet')).not.toEqual(movement('ironMagnet'));
    expect(movement('narrowFan')).toContain('60° cone');
    expect(movement('wideFan')).toContain('120° cone');
  });
});
