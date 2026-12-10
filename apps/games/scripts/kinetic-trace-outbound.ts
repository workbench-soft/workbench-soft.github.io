import { HEARTBEAT_PING } from '../src/shared/machine-heartbeat.ts';

import { parseClientPresence } from '../src/shared/machine-presence.ts';

type Packet = { t: string; [key: string]: unknown };

// Credit acknowledgements release transport backpressure; they do not edit the room.
// Keep malformed acknowledgements and all unrecognized packets in the mutation assertion.
function isFrameAck(packet: Packet) {
  return (
    packet.t === 'frame-ack' &&
    Object.keys(packet).length === 2 &&
    typeof packet.count === 'number' &&
    Number.isSafeInteger(packet.count) &&
    packet.count > 0 &&
    packet.count % 4 === 0
  );
}

export function traceMutationPackets<T extends Packet>(packets: readonly T[]): T[] {
  return packets.filter(
    (packet) =>
      !['cursor', 'inspect-subscribe', 'replay-request'].includes(packet.t) &&
      !isFrameAck(packet) &&
      !parseClientPresence(packet) &&
      JSON.stringify(packet) !== HEARTBEAT_PING,
  );
}
