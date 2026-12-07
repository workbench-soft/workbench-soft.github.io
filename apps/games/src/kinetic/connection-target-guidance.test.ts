import { describe, expect, it } from 'vitest';
import type { Blueprint } from '../shared/machine.ts';
import { beginPortConnection, choosePort, type PortContext } from './port-authoring-state.ts';
import { connectionTargetGuidance, connectionTargetNotice } from './connection-target-guidance.ts';

function fixture(): PortContext {
  const design: Blueprint = {
    parts: [
      { id: 'source', kind: 'manualSwitch', x: 100, y: 100, a: 0 },
      { id: 'peer', kind: 'manualSwitch', x: 100, y: 200, a: 0 },
      { id: 'gate', kind: 'notGate', x: 300, y: 100, a: 0 },
      { id: 'latch', kind: 'setResetLatch', x: 300, y: 200, a: 0 },
      { id: 'ball', kind: 'ball', x: 300, y: 300, a: 0 },
    ],
    links: [],
  };
  const s = { design, level: -1, firstLink: '', selected: 'source' };
  beginPortConnection(s, 'source');
  return s;
}

describe('Connection target guidance', () => {
  it('marks distinct directly connectable parts, not incompatible objects or multiple ports', () => {
    const s = fixture();
    const result = connectionTargetGuidance(s);
    expect(result.direct).toBe(2);
    expect(result.precise).toBe(0);
    expect(result.markers.map(({ partId }) => partId)).toEqual(['gate', 'latch']);
    expect(connectionTargetGuidance(s)).toBe(result);
    expect(connectionTargetNotice(s)).toContain('Ready to connect: 2');
  });

  it('distinguishes a blocked selected port from another valid named port and invalidates on a choice change', () => {
    const s = fixture();
    s.design = {
      ...s.design,
      links: [{ id: 'used', from: 'peer', to: 'latch', type: 'wire', length: 0, targetPort: 'set' }],
    };
    s.selected = 'latch';
    choosePort(s, 'set');
    const precise = connectionTargetGuidance(s);
    expect(precise.direct).toBe(1);
    expect(precise.precise).toBe(1);
    expect(precise.markers.find(({ partId }) => partId === 'latch')?.direct).toBe(false);
    expect(connectionTargetNotice(s)).toContain('Choose a port in Inspector');
    choosePort(s, 'reset');
    expect(connectionTargetGuidance(s).direct).toBe(2);
    expect(connectionTargetGuidance(s)).not.toBe(precise);
  });

  it('reclassifies from authoritative snapshots after endpoints become occupied', () => {
    const s = fixture();
    const first = connectionTargetGuidance(s);
    s.design = {
      ...s.design,
      links: [
        { id: 'gate-link', from: 'peer', to: 'gate', type: 'wire', length: 0 },
        { id: 'latch-link', from: 'source', to: 'latch', type: 'wire', length: 0, targetPort: 'set' },
      ],
    };
    expect(connectionTargetGuidance(s)).not.toBe(first);
    expect(connectionTargetGuidance(s).markers).toEqual([]);
    expect(connectionTargetNotice(s)).toContain('No compatible parts');
  });
});
