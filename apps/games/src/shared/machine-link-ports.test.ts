import { describe, expect, it } from 'vitest';
import type { Blueprint, Link, Part } from './machine.ts';
import { resolveBlueprintPorts, resolveLinkPorts } from './machine-link-ports.ts';

const parts: Part[] = [
  { id: 'sensor', kind: 'sensor', x: 0, y: 0, a: 0 },
  { id: 'drive', kind: 'switchedGear', x: 0, y: 0, a: 0 },
  { id: 'gear', kind: 'gearSmall', x: 0, y: 0, a: 0 },
  { id: 'winch', kind: 'lightWinch', x: 0, y: 0, a: 0 },
  { id: 'load', kind: 'ball', x: 0, y: 0, a: 0 },
  { id: 'block', kind: 'liftingBlock', x: 0, y: 0, a: 0 },
  { id: 'second', kind: 'crate', x: 0, y: 0, a: 0 },
  { id: 'spring', kind: 'softSpring', x: 0, y: 0, a: 0 },
];

const byId = new Map(parts.map((part) => [part.id, part]));
const link = (from: string, to: string, type?: Link['type']): Link => ({
  id: from + '-' + to,
  from,
  to,
  length: 100,
  type,
});

describe('W02 stable link port references', () => {
  it('identifies directed signal and bidirectional transmission endpoints', () => {
    expect(resolveLinkPorts(link('sensor', 'drive', 'wire'), byId)).toEqual({
      linkId: 'sensor-drive',
      from: { partId: 'sensor', portId: 'signal-out' },
      to: { partId: 'drive', portId: 'signal-in' },
    });
    expect(resolveLinkPorts(link('drive', 'gear', 'gear'), byId)).toEqual({
      linkId: 'drive-gear',
      from: { partId: 'drive', portId: 'axle' },
      to: { partId: 'gear', portId: 'axle' },
    });
  });

  it('resolves legacy reversed ropes without rewriting link direction', () => {
    const reversed = link('load', 'winch', 'rope');
    expect(resolveLinkPorts(reversed, byId)).toEqual({
      linkId: 'load-winch',
      from: { partId: 'load', portId: 'rope-load' },
      to: { partId: 'winch', portId: 'rope-anchor' },
    });
    expect(reversed.from).toBe('load');
  });

  it('distinguishes the two hoist sides and rejects incompatible or unknown endpoints', () => {
    const design: Blueprint = {
      parts,
      links: [
        link('block', 'load', 'hoistLeft'),
        link('block', 'second', 'hoistRight'),
        link('drive', 'sensor', 'wire'),
        link('gear', 'drive', 'belt'),
        link('missing', 'load', 'rope'),
        link('gear', 'gear', 'gear'),
      ],
    };
    const result = resolveBlueprintPorts(design);
    expect(result.resolved.map((item) => item.from.portId)).toEqual(['hoistLeft', 'hoistRight']);
    expect(result.unresolved).toEqual(['drive-sensor', 'gear-drive', 'missing-load', 'gear-gear']);
    expect(resolveLinkPorts(link('load', 'block', 'hoistLeft'), byId)).toBeUndefined();
    expect(resolveLinkPorts(link('load', 'second'), byId)).toEqual({
      linkId: 'load-second',
      from: { partId: 'load', portId: 'spring' },
      to: { partId: 'second', portId: 'spring' },
    });
  });

  it('resolves dedicated spring anchors in either stored direction', () => {
    expect(resolveLinkPorts(link('spring', 'load'), byId)?.from.portId).toBe('spring-anchor');
    expect(resolveLinkPorts(link('load', 'spring'), byId)?.to.portId).toBe('spring-anchor');
    expect(resolveLinkPorts(link('spring', 'block'), byId)).toBeUndefined();
  });
});
