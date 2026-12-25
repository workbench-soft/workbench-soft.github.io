import { describe, expect, it } from 'vitest';
import { readPresencePeers } from './presence-peers';
import { validatePaintPresence, validatePresenceIdentity } from './presence-validation';
import { maxPresencePeers, maxPresencePoints } from './presence-types';
import { identity, presence, size } from './presence-fixture';

describe('transient presence validation', () => {
  it('copies a bounded allowlist without trusting role, member, or arbitrary styling fields', () => {
    const raw = presence({
      role: 'owner',
      memberId: 'claimed',
      token: 'secret',
      user: { ...identity, role: 'owner', html: '<script>' },
      cursor: { x: 10, y: 20, extra: 'secret' },
    });
    const next = validatePaintPresence(raw, size)!;
    expect(next.user).toEqual(identity);
    expect(next.cursor).toEqual({ x: 10, y: 20 });
    expect(Object.isFrozen(next)).toBe(true);
    expect(JSON.stringify(next)).not.toMatch(/owner|claimed|secret|script/);
  });

  it('rejects invalid names, colors, geometry, tools and unbounded strokes', () => {
    const stroke = { id: 1, tool: 'brush', width: 20, color: '#000000', opacity: 1, points: [{ x: 1, y: 2 }] };
    for (const patch of [
      { user: { ...identity, name: 'x'.repeat(81) } },
      { user: { ...identity, name: 'Line\nbreak' } },
      { user: { ...identity, color: 'url(secret)' } },
      { cursor: { x: Infinity, y: 2 } },
      { cursor: { x: -1, y: 2 } },
      { cursor: { x: 961, y: 2 } },
      { tool: 'eval' },
      { selection: { x: 900, y: 2, w: 100, h: 30 } },
      { selection: { x: 2, y: 2, w: 0, h: 3 } },
      { stroke: { ...stroke, width: 201 } },
      { stroke: { ...stroke, opacity: NaN } },
      { stroke: { ...stroke, points: Array.from({ length: maxPresencePoints + 1 }, () => ({ x: 1, y: 2 })) } },
    ])
      expect(validatePaintPresence(presence(patch), size)).toBeNull();
    expect(validatePaintPresence(presence({ stroke }), size)?.stroke).toEqual(stroke);
    for (const tool of ['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn', 'clone'])
      expect(validatePaintPresence(presence({ tool, stroke: { ...stroke, tool } }), size)?.stroke?.tool).toBe(tool);
    for (const tool of ['text', 'transform', 'smart', 'constructor'])
      expect(validatePaintPresence(presence({ stroke: { ...stroke, tool } }), size)).toBeNull();
    expect(() => validatePresenceIdentity({ name: 'Artist', color: '#abcdef80' })).toThrow();
  });

  it('bounds peer scanning, preserves the local participant and isolates malformed senders', () => {
    const states = new Map<number, unknown>();
    states.set(2, { paint: presence({ cursor: { x: -1, y: 0 } }) });
    for (let id = 3; id < 200; id++) states.set(id, { paint: presence() });
    states.set(1, { paint: presence() });
    const peers = readPresencePeers(states, size, 1);
    expect(peers).toHaveLength(maxPresencePeers);
    expect(peers[0].clientId).toBe(1);
    expect(peers.some((peer) => peer.clientId === 2)).toBe(false);
    expect(peers.every((peer) => Object.isFrozen(peer))).toBe(true);
  });
});
