import { limits, type Member, type ServerMessage, type State } from '../../../apps/paint/src/protocol';
import { createRoomAwareness } from './room-awareness';
import { SharedRoomFailure } from './room-api';
import { validatePaintPresence } from './presence-validation';
import type { RoomConnection } from './room-session-socket';
import type { V3SessionState } from './room-v3-session-state';

type PresenceMessage = Extract<ServerMessage, { type: 'presence' | 'leave' }>;

export function createV3SessionPresence(
  state: Pick<V3SessionState, 'member' | 'presenceSize'>,
  connection: () => RoomConnection | undefined,
  failed: (error: unknown) => void,
) {
  // A viewer cannot paint, so a stroke under a viewer's name is not shown.
  function admit(value: unknown, member: Member | null) {
    const valid = validatePaintPresence(value, state.presenceSize());
    return valid && member?.role === 'viewer' ? { ...valid, stroke: null } : valid;
  }
  const channel = createRoomAwareness({
    member: state.member,
    size: state.presenceSize,
    now: Date.now,
    send(presence) {
      const socket = connection();
      const member = state.member();
      if (!socket?.open || socket.buffered > 262_144 || !member || member.expiresAt <= Date.now()) return;
      const value = { v: 1, type: 'presence', presence: admit(presence, member) };
      if (JSON.stringify(value).length > limits.presenceBytes) return;
      try {
        socket.send(value);
      } catch {
        failed(new SharedRoomFailure('network'));
      }
    },
  });
  return {
    ...channel,
    replace(participants: State['participants']) {
      channel.replace(participants.map((peer) => ({ ...peer, presence: admit(peer.presence, peer.member) })));
    },
    receive(message: PresenceMessage) {
      if (message.type === 'leave') channel.leave(message.memberId);
      else channel.receive(message.member, admit(message.presence, message.member));
    },
  };
}
