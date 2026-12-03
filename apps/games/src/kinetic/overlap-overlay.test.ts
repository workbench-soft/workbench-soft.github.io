import { describe, expect, it } from 'vitest';
import type { Blueprint } from '../shared/machine.ts';
import { cachedOverlaps } from './overlap-overlay.ts';

describe('W02 overlap diagnostic cache', () => {
  it('reuses unchanged geometry and invalidates in-place edits and link changes', () => {
    const design: Blueprint = {
      parts: [
        { id: 'drive', kind: 'gearDrive', x: 100, y: 100, a: 0 },
        { id: 'gear', kind: 'gearSmall', x: 152, y: 100, a: 0 },
      ],
      links: [],
    };
    const first = cachedOverlaps(design);
    expect(first).toEqual(['drive', 'gear']);
    expect(cachedOverlaps(design)).toBe(first);
    design.links.push({ id: 'link', type: 'gear', from: 'drive', to: 'gear', length: 52 });
    expect(cachedOverlaps(design)).toEqual([]);
    design.parts[1].x = 130;
    expect(cachedOverlaps(design)).toEqual(['drive', 'gear']);
    design.parts[1].x = 200;
    expect(cachedOverlaps(design)).toEqual([]);
  });
});
