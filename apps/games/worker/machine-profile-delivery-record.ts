import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { validProfileId } from './machine-profile-credential.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { creditKey } from './machine-personal-credit.ts';
import type { ProfileRoomRegistration } from './machine-profile-room-index.ts';

export const PROFILE_DELIVERY_KEY = 'room-profile-delivery-v1';
const LIMIT = 64;
export type ProfileDelivery = {
  actor: string;
  profileId: string;
  linkId?: string;
  generation: number;
  delivered: number;
  attempts: number;
  retryAt: number;
};
const integer = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
function valid(value: unknown): value is ProfileDelivery {
  const v = value as ProfileDelivery;
  return (
    !!v &&
    isCommandId(v.actor) &&
    validProfileId(v.profileId) &&
    (v.linkId === undefined || isCommandId(v.linkId)) &&
    integer(v.generation) &&
    v.generation > 0 &&
    integer(v.delivered) &&
    v.delivered <= v.generation &&
    integer(v.attempts) &&
    v.attempts <= 10 &&
    integer(v.retryAt)
  );
}
export async function readProfileDeliveries(storage: RoomStorage): Promise<ProfileDelivery[]> {
  const value = (await storage.get([PROFILE_DELIVERY_KEY])).get(PROFILE_DELIVERY_KEY);
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > LIMIT ||
    !value.every(valid) ||
    new Set(value.map((entry) => entry.actor)).size !== value.length
  )
    throw Error('Invalid profile delivery journal');
  return value;
}

export function pendingDelivery(entry: ProfileDelivery) {
  return entry.delivered < entry.generation;
}

export async function scheduleProfileDelivery(storage: RoomStorage, when: number) {
  if (!storage.getAlarm || !storage.setAlarm) return;
  const alarm = await storage.getAlarm();
  if (alarm === null || alarm > when) await storage.setAlarm(when);
}

// Called under the room queue, before the atomic victory/credit write.
// An early alarm waits behind the same queue; a failed commit leaves no award.
export async function profileCreditWrites(storage: RoomStorage, credits: Record<string, unknown>) {
  if (!Object.keys(credits).length) return {};
  const entries = await readProfileDeliveries(storage);
  let changed = false;
  const next = entries.map((entry) => {
    if (!Object.hasOwn(credits, creditKey(entry.actor))) return entry;
    if (entry.generation === Number.MAX_SAFE_INTEGER) throw Error('Profile delivery generation exhausted');
    changed = true;
    return { ...entry, generation: entry.generation + 1 };
  });
  if (!changed) return {};
  await scheduleProfileDelivery(storage, Date.now() + 1000);
  return { [PROFILE_DELIVERY_KEY]: next };
}

export async function linkProfile(
  storage: RoomStorage,
  actor: string,
  profileId: string,
  register?: () => Promise<ProfileRoomRegistration>,
) {
  if (!isCommandId(actor) || !validProfileId(profileId)) throw Error('Invalid profile link');
  const entries = await readProfileDeliveries(storage);
  const existing = entries.find((entry) => entry.actor === actor);
  if (existing && existing.profileId !== profileId) return 'conflict' as const;
  if (!existing && entries.length >= LIMIT) return 'full' as const;
  const registration = await register?.();
  if (registration === 'denied') return 'registration-denied' as const;
  if (registration === 'full') return 'registration-full' as const;
  if (existing) {
    if (pendingDelivery(existing)) await scheduleProfileDelivery(storage, Date.now() + 1000);
    return 'linked' as const;
  }
  const entry = { actor, profileId, linkId: crypto.randomUUID(), generation: 1, delivered: 0, attempts: 0, retryAt: 0 };
  await scheduleProfileDelivery(storage, Date.now() + 1000);
  await storage.put({ [PROFILE_DELIVERY_KEY]: [...entries, entry] });
  return 'created' as const;
}
