import {
  INSPECTION_BYTES,
  INSPECTION_INTERVAL_MS,
  type InspectionFrame,
} from '../src/shared/machine-inspection-protocol.ts';

export type InspectionSubscription = {
  requestId: string;
  partId: string;
  next: number;
  pending?: InspectionFrame;
  timer?: ReturnType<typeof setTimeout>;
};
export function clearInspection(subscription: InspectionSubscription) {
  if (subscription.timer !== undefined) clearTimeout(subscription.timer);
  subscription.timer = subscription.pending = undefined;
}
export function deliverInspection(
  subscription: InspectionSubscription,
  packet: InspectionFrame,
  send: (value: InspectionFrame) => void,
) {
  const encoder = new TextEncoder();
  while (encoder.encode(JSON.stringify(packet)).byteLength > INSPECTION_BYTES && packet.observation?.contacts.length) {
    packet.observation.contacts.pop();
    packet.observation.truncated = true;
  }
  if (encoder.encode(JSON.stringify(packet)).byteLength > INSPECTION_BYTES) return;
  subscription.pending = packet;
  if (subscription.timer !== undefined) return;
  const flush = () => {
    subscription.timer = undefined;
    const pending = subscription.pending;
    subscription.pending = undefined;
    if (!pending) return;
    subscription.next = Date.now() + INSPECTION_INTERVAL_MS;
    try {
      send(pending);
    } catch {
      clearInspection(subscription);
    }
  };
  const wait = subscription.next - Date.now();
  if (wait <= 0) flush();
  else subscription.timer = setTimeout(flush, wait);
}
