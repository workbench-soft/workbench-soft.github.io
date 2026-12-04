import { fail } from './errors';
import { limits } from '../src/protocol';
export type Rate = { tokens: number; at: number };
export function consume(rate: Rate, cost: number, capacity: number, perSecond: number, now = Date.now()) {
  rate.tokens = Math.min(capacity, rate.tokens + (Math.max(0, now - rate.at) * perSecond) / 1000);
  rate.at = now;
  if (rate.tokens < cost) return false;
  rate.tokens -= cost;
  return true;
}
export async function limitReservations(storage: DurableObjectStorage) {
  const now = Date.now();
  const rate = (await storage.get<Rate>('reservation-limit')) ?? { tokens: 10, at: now };
  if (!consume(rate, 1, 10, 10 / 3600, now)) fail(429, 'creation-rate-limit');
  await storage.put('reservation-limit', rate);
  await storage.setAlarm(now + 24 * 60 * 60 * 1000);
  return new Response(null, { status: 204 });
}
export async function limitIngress(storage: DurableObjectStorage) {
  const now = Date.now();
  const rate = (await storage.get<Rate>('ingress-limit')) ?? { tokens: 200, at: now };
  if (!consume(rate, 1, 200, 60, now)) fail(429, 'request-rate-limit');
  await storage.put('ingress-limit', rate);
  await storage.setAlarm(now + 24 * 60 * 60 * 1000);
  return new Response(null, { status: 204 });
}
export async function limitCommit(storage: DurableObjectStorage, member: string, bytes: number) {
  const at = Date.now();
  const key = 'write-rate:' + member;
  const rate = (await storage.get<{ edits: Rate; bytes: Rate }>(key)) ?? {
    edits: { tokens: 24, at },
    bytes: { tokens: 8 * limits.updateBytes, at },
  };
  const allowed =
    consume(rate.edits, 1, 24, 8, at) && consume(rate.bytes, bytes, 8 * limits.updateBytes, limits.updateBytes / 2, at);
  await storage.put(key, rate);
  if (!allowed) fail(429, 'edit-rate-limit');
}
