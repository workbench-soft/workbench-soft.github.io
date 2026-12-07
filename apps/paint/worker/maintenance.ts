import type { PaintRoom } from './room';
import { assetKey } from './assets';
import { fail } from './errors';
import { retentionPins, retainedPrefix } from './generation-storage';
import { deletePrefix } from './storage-batches';

const day = 24 * 60 * 60 * 1000;
export async function scheduleMaintenance(room: PaintRoom) {
  const record = room.record;
  if (!record) return;
  const now = Date.now();
  let expiry = record.members.reduce(
    (next, member) => (member.expiresAt > now ? Math.min(next, member.expiresAt) : next),
    now + day,
  );
  if (record.retained) expiry = Math.min(expiry, record.retained.expiresAt);
  if (Object.values(record.assets).some((asset) => !asset.pinned && asset.retiredAt !== undefined)) expiry = now + 1000;
  await room.ctx.storage.setAlarm(Math.max(now + 1000, expiry));
}
export async function maintain(room: PaintRoom) {
  if (!room.record) {
    await room.ctx.storage.deleteAll();
    return;
  }
  const next = structuredClone(room.record);
  const now = Date.now();
  const expiredEpoch =
    next.retained && (next.retained.expiresAt <= now || next.deleted) ? next.retained.epoch : undefined;
  if (expiredEpoch !== undefined) {
    delete next.retained;
    retentionPins(next);
  }
  if (!next.initialized && next.createdAt + day < now) {
    next.deleted = true;
    next.members = [];
    next.tickets = [];
    next.invites = [];
  }
  const abandoned = Object.entries(next.assets).filter(
    ([, asset]) => next.deleted || (!asset.pinned && (asset.retiredAt !== undefined || asset.createdAt + day < now)),
  );
  for (const [digest] of abandoned) delete next.assets[digest];
  next.invites = next.invites.filter((invite) => invite.expiresAt > now);
  next.tickets = next.tickets.filter((ticket) => ticket.expiresAt > now);
  await room.save(next);
  if (expiredEpoch !== undefined) await deletePrefix(room.ctx.storage, retainedPrefix(expiredEpoch));
  room.peers.prune();
  if (abandoned.length) await room.env.PAINT_ASSETS.delete(abandoned.map(([digest]) => assetKey(next.room, digest)));
  // Clean uploads whose R2 write succeeded but whose room-record write failed.
  let cursor: string | undefined;
  do {
    const page = await room.env.PAINT_ASSETS.list({ prefix: next.room + '/assets/', cursor, limit: 256 });
    const garbage = page.objects.filter(
      (entry) => next.deleted || (!next.assets[entry.key.split('/').at(-1)!] && entry.uploaded.getTime() + day < now),
    );
    if (garbage.length) await room.env.PAINT_ASSETS.delete(garbage.map((entry) => entry.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  if (!next.deleted) await scheduleMaintenance(room);
}
export async function removeRoom(room: PaintRoom, expectedRevision: unknown) {
  const next = structuredClone(room.required());
  if (expectedRevision !== next.revision) fail(409, 'revision-conflict');
  next.deleted = true;
  next.members = [];
  next.tickets = [];
  next.invites = [];
  await room.save(next);
  room.peers.prune();
  await room.ctx.storage.setAlarm(Date.now() + 1000);
  return new Response(null, { status: 204 });
}
