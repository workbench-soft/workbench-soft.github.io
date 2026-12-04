import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { PresenceParticipant, PresencePeer } from './presence-types';

type Snapshot = readonly PresenceParticipant[] | null;
type Store = { getSnapshot: () => Snapshot; subscribe: (listener: () => void) => () => void };
type Record = {
  store: Store;
  attach: () => { update: (peers: readonly PresencePeer[], self: number) => void; dispose: () => void };
};
const key = Symbol.for('workbench-soft.paint.presence-participants.v1');

function record(target: EventTarget): Record {
  const existing = Reflect.get(target, key) as Record | undefined;
  if (existing) return existing;
  let snapshot: Snapshot = null;
  let owner: symbol | null = null;
  const listeners = new Set<() => void>();
  const publish = (next: Snapshot) => {
    if (next === snapshot) return;
    snapshot = next;
    for (const listener of listeners) listener();
  };
  const store: Store = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
  const value: Record = {
    store,
    attach() {
      if (owner) throw new Error('Participant presence is already attached.');
      const identity = Symbol();
      owner = identity;
      return {
        update(peers, self) {
          if (owner !== identity) return;
          const next = peers.map(({ clientId, user, tool }) =>
            Object.freeze({ ...user, clientId, tool, self: clientId === self }),
          );
          if (
            snapshot &&
            snapshot.length === next.length &&
            next.every((row, i) => {
              const old = snapshot![i];
              return (
                row.clientId === old.clientId &&
                row.name === old.name &&
                row.color === old.color &&
                row.tool === old.tool &&
                row.self === old.self
              );
            })
          )
            return;
          publish(Object.freeze(next));
        },
        dispose() {
          if (owner !== identity) return;
          owner = null;
          publish(null);
        },
      };
    },
  };
  Reflect.set(target, key, value);
  registerPaintPort(target, 'collaboration-participants', store);
  return value;
}

export const getPresenceParticipants = (target: EventTarget) => record(target).store;
export const publishPresenceParticipants = (target: EventTarget) => record(target).attach();
