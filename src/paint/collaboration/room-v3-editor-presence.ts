import { connectSharedPresence } from './presence-controller';
import type { PresenceIdentity } from './presence-types';
import type { RoomV3Session } from './room-v3-session';

export function attachV3EditorPresence(
  target: EventTarget,
  identity: PresenceIdentity | undefined,
  session: RoomV3Session,
) {
  if (!identity) return;
  return connectSharedPresence({
    target,
    awareness: session.awareness,
    identity,
    size: session.presenceSize,
    visibility: target as Document,
  });
}
