import { limits } from '../src/protocol';
import type { PaintRoom } from './room';
import { jsonBody, idPattern } from './bytes';
import { requireOwner } from './auth';
import { exactKeys, fail } from './errors';
import type { MemberRecord } from './record';
import { issueCapability } from './capability';
export async function createInvite(room: PaintRoom, request: Request, owner: MemberRecord) {
  requireOwner(owner);
  const body = await jsonBody(request);
  exactKeys(body, ['role', 'expiresInSeconds']);
  const seconds = body.expiresInSeconds ?? 86400;
  if (
    (body.role !== 'editor' && body.role !== 'viewer') ||
    !Number.isSafeInteger(seconds) ||
    (seconds as number) < 1 ||
    (seconds as number) > 604800
  )
    fail(400, 'invalid-invitation');
  const next = structuredClone(room.required());
  next.invites = next.invites.filter((invite) => invite.expiresAt > Date.now());
  if (next.invites.length >= limits.invites) fail(429, 'invitation-quota');
  const invite = {
    id: crypto.randomUUID(),
    role: body.role,
    expiresAt: Date.now() + (seconds as number) * 1000,
  } as const;
  const capability = await issueCapability(
    next.room,
    { kind: 'invite', role: invite.role },
    invite.expiresAt,
    Date.now(),
  );
  next.invites.push({ ...invite, hash: capability.record.hash });
  await room.save(next);
  return Response.json({ ...invite, token: capability.token }, { status: 201 });
}
export async function revokeInvite(room: PaintRoom, owner: MemberRecord, id: string) {
  requireOwner(owner);
  const next = structuredClone(room.required());
  if (!idPattern.test(id) || !next.invites.some((invite) => invite.id === id)) fail(404, 'invite-not-found');
  next.invites = next.invites.filter((invite) => invite.id !== id);
  await room.save(next);
  return new Response(null, { status: 204 });
}
