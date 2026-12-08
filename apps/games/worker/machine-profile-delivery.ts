import { creditKey, decodeCredit } from './machine-personal-credit.ts';
import {
  pendingDelivery,
  readProfileDeliveries,
  scheduleProfileDelivery,
  PROFILE_DELIVERY_KEY,
  type ProfileDelivery,
} from './machine-profile-delivery-record.ts';
import type { VerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RoomQueue } from './machine-room-queue.ts';

export type CreditTarget = (profileId: string, credits: VerifiedCredits) => Promise<boolean | 'erased'>;
const BATCH = 4;
const WATCHDOG_MS = 60000;
const MAX_RETRY_MS = 900000;

async function scheduleNext(storage: RoomStorage, entries: ProfileDelivery[], now: number) {
  const pending = entries.filter(pendingDelivery);
  if (pending.length)
    await scheduleProfileDelivery(storage, Math.max(now + 1000, Math.min(...pending.map((e) => e.retryAt))));
}

function settle(entry: ProfileDelivery, sent: ProfileDelivery, ok: boolean, now: number) {
  if (entry.profileId !== sent.profileId || entry.linkId !== sent.linkId || entry.delivered >= sent.generation)
    return entry;
  if (ok) return { ...entry, delivered: sent.generation, attempts: 0, retryAt: 0 };
  if (entry.generation !== sent.generation) return entry;
  const attempts = Math.min(entry.attempts + 1, 10);
  return { ...entry, attempts, retryAt: now + Math.min(MAX_RETRY_MS, 1000 * 2 ** attempts) };
}

export async function deliverProfileCredits(
  storage: RoomStorage,
  queue: RoomQueue,
  send: CreditTarget,
  clock = Date.now,
) {
  const batch = await queue.run(async () => {
    const pending = (await readProfileDeliveries(storage)).filter(pendingDelivery);
    const now = clock();
    const due = pending.filter((entry) => entry.retryAt <= now).slice(0, BATCH);
    if (!due.length) {
      await scheduleNext(storage, pending, now);
      return [];
    }
    // Cover interruption after remote commit but before local acknowledgement.
    await scheduleProfileDelivery(storage, now + WATCHDOG_MS);
    const stored = await storage.get(due.map((entry) => creditKey(entry.actor)));
    return due.map((entry) => ({
      entry,
      credits: { ...decodeCredit(stored.get(creditKey(entry.actor))), catalogVersion: 1 as const },
    }));
  });
  if (!batch.length) return;
  // Do not hold the authoritative room queue during cross-object delivery.
  const results = await Promise.all(
    batch.map(async ({ entry, credits }) => {
      try {
        return { entry, ok: await send(entry.profileId, credits) };
      } catch {
        return { entry, ok: false };
      }
    }),
  );
  await queue.run(async () => {
    const entries = await readProfileDeliveries(storage);
    const byActor = new Map(results.map((result) => [result.entry.actor, result]));
    const now = clock();
    const next = entries.flatMap((entry) => {
      const result = byActor.get(entry.actor);
      if (!result || entry.profileId !== result.entry.profileId || entry.linkId !== result.entry.linkId) return [entry];
      if (result.ok === 'erased') return [];
      return [settle(entry, result.entry, result.ok, now)];
    });
    await scheduleNext(storage, next, now);
    if (next.length !== entries.length || next.some((entry, index) => entry !== entries[index]))
      await storage.put({ [PROFILE_DELIVERY_KEY]: next });
  });
}
