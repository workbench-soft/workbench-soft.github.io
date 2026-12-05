import { INSPECTION_INTERVAL_MS, parseInspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import type { Peer } from './machine-peer-access.ts';

export type InspectionAttachment = { next: number; requestId?: string; partId?: string };
export function decodeInspectionAttachment(value: unknown, now = Date.now()): InspectionAttachment | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as InspectionAttachment;
  if (!Number.isSafeInteger(v.next) || v.next < 0 || v.next > now + INSPECTION_INTERVAL_MS) return;
  if (v.requestId === undefined && v.partId === undefined) return { next: v.next };
  const command = parseInspectionCommand({ t: 'inspect-subscribe', v: 1, requestId: v.requestId, partId: v.partId });
  if (command?.t !== 'inspect-subscribe' || !command.partId) return;
  return { next: v.next, requestId: command.requestId, partId: command.partId };
}
export function readInspectionAttachment(ws: WebSocket) {
  return decodeInspectionAttachment((ws.deserializeAttachment() as Peer | null)?.inspection);
}
export function saveInspectionAttachment(ws: WebSocket, value?: InspectionAttachment) {
  const peer = ws.deserializeAttachment() as Peer | null;
  if (!peer || peer.revoked || ws.readyState !== 1) return;
  if (value === undefined && peer.inspection === undefined) return;
  const { inspection: _old, ...retained } = peer;
  // Never attach transient packets/timers; preserve current membership and independent request buckets.
  const inspection = value && {
    next: value.next,
    ...(value.partId && value.requestId ? { partId: value.partId, requestId: value.requestId } : {}),
  };
  ws.serializeAttachment({ ...retained, ...(inspection ? { inspection } : {}) });
}
