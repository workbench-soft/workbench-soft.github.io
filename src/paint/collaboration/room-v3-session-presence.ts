import { limits, type ServerMessage, type State } from '../../../apps/paint/src/protocol';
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
  // Raster writing is not enabled in v3 yet. Never display or transmit an
  // apparently writable stroke while the corresponding command is gated.
  function withoutStroke(value: unknown) {
    const valid = validatePaintPresence(value, state.presenceSize());
    return valid ? { ...valid, stroke: null } : null;
  }
  const channel = createRoomAwareness({
    member: state.member,
    size: state.presenceSize,
    now: Date.now,
    send(presence) {
      const socket = connection();
      const member = state.member();
      if (!socket?.open || socket.buffered > 262_144 || !member || member.expiresAt <= Date.now()) return;
      const value = { v: 1, type: 'presence', presence: withoutStroke(presence) };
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
      channel.replace(participants.map((peer) => ({ ...peer, presence: withoutStroke(peer.presence) })));
    },
    receive(message: PresenceMessage) {
      if (message.type === 'leave') channel.leave(message.memberId);
      else channel.receive(message.member, withoutStroke(message.presence));
    },
  };
}
