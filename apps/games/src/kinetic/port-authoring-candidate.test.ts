import { describe, expect, it } from 'vitest';
import { portCandidate } from './port-authoring-candidate.ts';
import { compatiblePortTargets } from './port-authoring-targets.ts';
import { choosePort } from './port-authoring-state.ts';
import { portPart, portState } from './port-authoring-test-support.ts';
import { portUseCount } from './port-authoring-occupancy.ts';

describe('authoritative port choices', () => {
  it('honours an input-first selection while preserving automatic routing', () => {
    const s = portState([portPart('a', 'notGate'), portPart('b', 'notGate', 200)], [], 'signal-in', 'signal-out');
    const saved = structuredClone(s.design);
    expect(portCandidate(s.design, -1, 'a', 'b')?.link).toMatchObject({ from: 'a', to: 'b', type: 'wire' });
    expect(portCandidate(s.design, -1, 'a', 'b', 'signal-in', 'signal-out')?.link).toMatchObject({
      from: 'b',
      to: 'a',
      type: 'wire',
    });
    expect(compatiblePortTargets(s)).toEqual([expect.objectContaining({ partId: 'b', portId: 'signal-out' })]);
    expect(s.design).toEqual(saved);
  });

  it('offers independent SET/RESET choices and invalidates the list on a peer connection', () => {
    const s = portState(
      [
        portPart('switch', 'manualSwitch'),
        portPart('latch', 'setResetLatch', 200),
        portPart('peer', 'manualSwitch', 300),
      ],
      [],
      'signal-out',
    );
    const first = compatiblePortTargets(s);
    expect(first.map((target) => target.portId)).toEqual(['set', 'reset']);
    expect(compatiblePortTargets(s)).toBe(first);
    const link = portCandidate(s.design, -1, 'peer', 'latch', 'signal-out', 'set')!.link;
    s.design = { ...s.design, links: [link] };
    expect(compatiblePortTargets(s).map((target) => target.portId)).toEqual(['reset']);
    expect(portUseCount(s.design, { partId: 'latch', portId: 'set' })).toBe(1);
    expect(portUseCount(s.design, { partId: 'latch', portId: 'reset' })).toBe(0);
    choosePort(s, 'reset');
    expect(portCandidate(s.design, -1, 'switch', 'latch', 'signal-out', 'reset')?.link.targetPort).toBe('reset');
  });

  it('connects a named input first and never substitutes a different requested port', () => {
    const s = portState([portPart('latch', 'setResetLatch'), portPart('switch', 'manualSwitch', 200)], [], 'reset');
    expect(compatiblePortTargets(s)[0]?.link).toMatchObject({ from: 'switch', to: 'latch', targetPort: 'reset' });
    expect(portCandidate(s.design, -1, 'switch', 'latch', 'spring', 'reset')).toBeUndefined();
    expect(portCandidate(s.design, -1, 'latch', 'latch')).toBeUndefined();
    expect(portCandidate(s.design, -1, 'missing', 'latch')).toBeUndefined();
  });

  it('keeps physical hoist sides and locked connection anchors authoritative', () => {
    const s = portState(
      [portPart('challenge-hoist', 'liftingBlock', 400, 100), portPart('load', 'ball', 352, 220)],
      [],
      'hoistLeft',
      'rope-load',
    );
    const link = compatiblePortTargets(s)[0]?.link;
    expect(link).toMatchObject({ from: 'challenge-hoist', to: 'load', type: 'hoistLeft', length: 120 });
    expect(portCandidate(s.design, -1, s.firstLink, s.selected, 'hoistRight')).toBeUndefined();
    s.design = { ...s.design, parts: s.design.parts.map((p) => (p.id === 'load' ? { ...p, x: 448 } : p)) };
    expect(compatiblePortTargets(s)).toEqual([]);
    s.selected = s.firstLink;
    choosePort(s, 'hoistRight');
    expect(compatiblePortTargets(s)[0]?.link.type).toBe('hoistRight');
  });
});
