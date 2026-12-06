import { limits, type Member, type State } from '../../../apps/paint/src/protocol';
import { validatePaintPresence } from './presence-validation';
import type { PaintPresence, PresenceAwareness, PresenceSize } from './presence-types';
import { roomUpdateId } from './room-session-types';

// Stable IDs come from authenticated member wrappers, never from a presence payload.
export function createRoomAwareness(options: {
  member: () => Member | null;
  size: () => PresenceSize;
  now: () => number;
  send: (presence: PaintPresence | null) => void;
}) {
  const states = new Map<number, unknown>();
  const members = new Map<string, number>();
  const listeners = new Set<() => void>();
  let nextId = 1,
    disposed = false;
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const receive = (member: Member, value: unknown) => {
    if (disposed || member.id === options.member()?.id) return;
    if (
      !roomUpdateId.test(member.id) ||
      !['owner', 'editor', 'viewer'].includes(member.role) ||
      !Number.isSafeInteger(member.expiresAt) ||
      member.expiresAt <= options.now()
    )
      return;
    let id = members.get(member.id);
    if (id === undefined) {
      if (members.size >= limits.members || states.size >= limits.peers + 1) return;
      members.set(member.id, (id = nextId++));
    }
    const presence = value === null ? null : validatePaintPresence(value, options.size());
    if (!presence) states.delete(id);
    else states.set(id, { paint: presence });
  };
  const awareness: PresenceAwareness = {
    clientID: 0,
    getStates: () => new Map(states),
    setLocalStateField(field, value) {
      if (disposed || field !== 'paint') return;
      let presence = value === null ? null : validatePaintPresence(value, options.size());
      if (presence && options.member()?.role === 'viewer') presence = { ...presence, stroke: null };
      states.set(0, { paint: presence });
      options.send(presence);
      emit();
    },
    on: (_event, listener) => {
      listeners.add(listener);
    },
    off: (_event, listener) => {
      listeners.delete(listener);
    },
  };
  return {
    awareness,
    receive(member: Member, presence: unknown) {
      receive(member, presence);
      emit();
    },
    replace(participants: State['participants']) {
      for (const id of states.keys()) if (id !== 0) states.delete(id);
      for (const peer of participants.slice(0, limits.peers)) receive(peer.member, peer.presence);
      emit();
    },
    leave(memberId: string) {
      const id = members.get(memberId);
      if (id !== undefined) states.delete(id);
      emit();
    },
    clearRemote() {
      for (const id of states.keys()) if (id !== 0) states.delete(id);
      emit();
    },
    republish() {
      options.send((states.get(0) as { paint?: PaintPresence | null } | undefined)?.paint ?? null);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      states.clear();
      members.clear();
      emit();
      listeners.clear();
    },
  };
}
