import { describe, expect, it } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { endpointReach, partEndpoints, snapEndpoint } from './endpoint-snap.ts';
import { endpointSnapCopy } from './endpoint-snap-copy.ts';

const beam = (id: string, x: number, y: number, a = 0) => ({ id, kind: 'beam', x, y, a }) as Part;

describe('Endpoint snap', () => {
  it('exposes both ends of long parts only', () => {
    expect(partEndpoints(beam('a', 0, 0))).toEqual([
      { x: -75, y: 0 },
      { x: 75, y: 0 },
    ]);
    expect(partEndpoints({ kind: 'wall', x: 0, y: 0, a: 0 } as Part)).toEqual([]);
  });

  it('moves the dragged part so its end meets the nearest end within reach', () => {
    const snap = snapEndpoint(beam('m', 155, 5), [beam('a', 0, 0), beam('b', 600, 0)], 1);
    expect(snap).toMatchObject({ x: 150, y: 0, target: 'a', point: { x: 75, y: 0 } });
  });

  it('respects rotation, zoom-scaled reach and ignores itself', () => {
    expect(snapEndpoint(beam('m', 80, 100, Math.PI / 2), [beam('a', 0, 0)], 1)).toBeUndefined();
    expect(snapEndpoint(beam('m', 80, 80, Math.PI / 2), [beam('a', 0, 0)], 1)).toMatchObject({ x: 75, y: 75 });
    expect(snapEndpoint(beam('a', 151, 0), [beam('a', 0, 0)], 1)).toBeUndefined();
    expect(endpointReach(3)).toBe(4);
    expect(snapEndpoint(beam('m', 160, 0), [beam('a', 0, 0)], 3)).toBeUndefined();
    expect(snapEndpoint(beam('m', 160, 0), [beam('a', 0, 0)], 0.5)?.x).toBe(150);
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('explains the join in %s', (lang) => {
    expect(endpointSnapCopy(lang).lang).toBe(lang);
    expect(endpointSnapCopy(lang).joined.length).toBeGreaterThan(10);
  });
});
