import { describe, expect, it } from 'vitest';
import { wireAppearance } from './wire-highlight.ts';
import type { Link } from '../shared/machine.ts';

describe('Selected electrical endpoints', () => {
  const wire: Link = { id: 'w', from: 'source', to: 'target', type: 'wire', length: 0 };
  it('highlights both endpoint selections while preserving high/low distinction', () => {
    const high = new Set(['source']);
    expect(wireAppearance(wire, 'source', high)).toEqual(wireAppearance(wire, 'target', high));
    expect(wireAppearance(wire, 'target', high).width).toBeGreaterThan(wireAppearance(wire, 'other', high).width);
    expect(wireAppearance(wire, 'target', high).color).not.toBe(wireAppearance(wire, 'target', new Set()).color);
    expect(wireAppearance({ ...wire, type: 'rope' }, 'source', high).selected).toBe(false);
  });
});
