import { maxPresencePeers, type PresencePeer, type PresenceSize } from './presence-types';
import { validatePaintPresence } from './presence-validation';

export function readPresencePeers(states: ReadonlyMap<number, unknown>, size: PresenceSize, self: number) {
  const peers: PresencePeer[] = [];
  let inspected = 0;
  const add = (clientId: number, state: unknown) => {
    if (!Number.isSafeInteger(clientId) || clientId < 0 || clientId > 0xffffffff || !state || typeof state !== 'object')
      return;
    const value = validatePaintPresence(Reflect.get(state, 'paint'), size);
    if (value) peers.push(Object.freeze({ ...value, clientId }));
  };
  add(self, states.get(self));
  for (const [clientId, state] of states) {
    if (++inspected > maxPresencePeers * 4 || peers.length >= maxPresencePeers) break;
    if (clientId !== self) add(clientId, state);
  }
  return Object.freeze(peers.sort((a, b) => a.clientId - b.clientId));
}
