import { describe, expect, it } from 'vitest';
import { SPACE_PROTOCOL } from '../src/shared/machine-space.ts';
import { spaceUpgradeSocket } from './machine-space-gate.ts';

const socket = (query: string) =>
  new Request('https://games.test/games/ws/machine/x' + query, { headers: { Upgrade: 'websocket' } });

// Lives beside the Worker, so the src project doesn't type-check Worker globals such as WebSocketPair.
describe('spatial room socket gate', () => {
  it('lets planar rooms, current clients and plain requests through', () => {
    const design = { parts: [], links: [] };
    expect(spaceUpgradeSocket(socket(''), design)).toBeUndefined();
    expect(spaceUpgradeSocket(socket('?space=' + SPACE_PROTOCOL), { ...design, space: 'spatial' })).toBeUndefined();
    expect(spaceUpgradeSocket(new Request('https://games.test/x'), { ...design, space: 'spatial' })).toBeUndefined();
  });
});
