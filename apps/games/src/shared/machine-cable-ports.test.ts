import { describe, expect, it } from 'vitest';
import { LIMIT, type Kind, type Part } from './machine.ts';
import { partPorts } from './machine-ports.ts';
import { makeRope, ropeEndpoints } from './machine-rope-rules.ts';
import { hoistPort, makeHoistLink } from './machine-hoist-rules.ts';

const part = (kind: Kind, x: number, y: number): Part => ({ id: kind, kind, x, y, a: 0 });

describe('W02 cable ports', () => {
  it('describes rope anchors, winches and loose payloads', () => {
    for (const kind of ['ropeAnchor', 'lightWinch', 'heavyWinch'] as const) {
      expect(partPorts(kind).filter((port) => port.channel === 'rope')).toEqual([
        { id: 'rope-anchor', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: 0 },
      ]);
      const anchor = part(kind, 100, 100);
      const load = part('ball', 100, 200);
      expect(ropeEndpoints(load, anchor)).toEqual([anchor, load]);
      const link = makeRope(anchor, load, [], LIMIT, 'rope')!;
      expect(link.type).toBe('rope');
      expect(makeRope(anchor, part('crate', 100, 250), [link], LIMIT, 'extra')).toBeUndefined();
    }
    for (const kind of ['beam', 'lever', 'slideCarriage', 'sensor'] as const) {
      expect(partPorts(kind).some((port) => port.channel === 'rope')).toBe(false);
    }
  });

  it('exposes both stable hoist ports and uses their rotated offsets', () => {
    const block = part('liftingBlock', 200, 100);
    const ports = partPorts(block.kind).filter((port) => port.channel === 'rope');
    expect(ports).toEqual([
      { id: 'hoistLeft', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: -48 },
      { id: 'hoistRight', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: 48 },
    ]);
    const rotated = { ...block, a: Math.PI / 2 };
    expect(hoistPort(rotated, 'hoistLeft').x).toBeCloseTo(200);
    expect(hoistPort(rotated, 'hoistLeft').y).toBeCloseTo(52);
    const left = makeHoistLink(block, part('ball', 152, 200), [], LIMIT, 'left')!;
    const right = makeHoistLink(block, part('crate', 248, 200), [left], LIMIT, 'right')!;
    expect(left.type).toBe('hoistLeft');
    expect(right.type).toBe('hoistRight');
    expect(makeHoistLink(block, part('steel', 152, 250), [left, right], LIMIT, 'extra')).toBeUndefined();
  });
});
