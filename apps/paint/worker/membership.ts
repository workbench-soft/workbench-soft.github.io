import { limits } from '../src/protocol';
import type { PaintRoom } from './room';
import { hash, jsonBody, tokenPattern, roomPattern, idPattern } from './bytes';
import { activeMember, requireOwner } from './auth';
import { exactKeys, fail } from './errors';
import { freshRecord, publicMember, type MemberRecord } from './record';
import { authorizeCapability, issueCapability } from './capability';

const day = 24 * 60 * 60 * 1000;
export async function reserve(room: PaintRoom, request: Request) {
  const body = await jsonBody(request);
  exactKeys(body, ['v', 'room', 'token', 'name', 'documentVersion']);
  if (
    body.v !== 1 ||
    (body.documentVersion !== undefined && body.documentVersion !== 1 && body.documentVersion !== 2) ||
    typeof body.room !== 'string' ||
    !roomPattern.test(body.room) ||
    typeof body.token !== 'string' ||
    !tokenPattern.test(body.token) ||
    typeof body.name !== 'string' ||
    !body.name.trim() ||
    body.name.length > 120 ||
    [...body.name].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
  )
    fail(400, 'invalid-reservation');
  const digest = await hash(body.token);
  if (room.record) {
    const owner = room.record.members.find(
      (member) => member.hash === digest && member.role === 'owner' && activeMember(room.record, member.id),
    );
    if (!owner || room.record.deleted) fail(409, 'room-unavailable');
    if ((room.record.documentVersion ?? 1) !== (body.documentVersion ?? 1)) fail(409, 'document-version-conflict');
    return room.info(owner);
  }
  const owner: MemberRecord = {
    id: crypto.randomUUID(),
    role: 'owner',
    hash: digest,
    expiresAt: Date.now() + 365 * day,
  };
  await room.save(freshRecord(body.room, body.name.trim(), owner, (body.documentVersion as 1 | 2 | undefined) ?? 1));
  await room.schedule();
  return room.info(owner, 201);
}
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
export async function join(room: PaintRoom, request: Request) {
  const body = await jsonBody(request);
  exactKeys(body, ['invite', 'token']);
  if (
    typeof body.invite !== 'string' ||
    !tokenPattern.test(body.invite) ||
    typeof body.token !== 'string' ||
    !tokenPattern.test(body.token)
  )
    fail(403, 'access-denied');
  const next = structuredClone(room.required());
  const digest = await hash(body.token);
  const existing = next.members.find((member) => member.hash === digest && member.expiresAt > Date.now());
  if (existing) return room.info(existing);
  const inviteHash = await hash(body.invite);
  const invite = next.invites.find((value) => value.hash === inviteHash && value.expiresAt > Date.now());
  if (
    !invite ||
    !(await authorizeCapability(
      { ...invite, room: next.room, kind: 'invite' },
      body.invite,
      next.room,
      'redeem',
      Date.now(),
    ))
  )
    fail(403, 'invitation-unavailable');
  next.members = next.members.filter((member) => member.role === 'owner' || member.expiresAt > Date.now());
  if (next.members.length >= limits.members) fail(429, 'membership-quota');
  const member: MemberRecord = {
    id: crypto.randomUUID(),
    role: invite.role,
    expiresAt: Date.now() + 30 * day,
    hash: digest,
  };
  next.members.push(member);
  next.invites = next.invites.filter((value) => value.id !== invite.id);
  await room.save(next);
  await room.schedule();
  return room.info(member, 201);
}
export async function manageMember(room: PaintRoom, request: Request, owner: MemberRecord, id: string) {
  requireOwner(owner);
  if (!idPattern.test(id) || id === owner.id) fail(400, 'invalid-member');
  const next = structuredClone(room.required());
  const member = next.members.find((value) => value.id === id);
  if (!member) fail(404, 'member-not-found');
  if (request.method === 'DELETE') next.members = next.members.filter((value) => value.id !== id);
  else {
    const body = await jsonBody(request);
    exactKeys(body, ['role', 'expiresAt']);
    if (
      (body.role !== 'editor' && body.role !== 'viewer') ||
      !Number.isSafeInteger(body.expiresAt) ||
      (body.expiresAt as number) <= Date.now() ||
      (body.expiresAt as number) > Date.now() + 30 * day
    )
      fail(400, 'invalid-membership');
    member.role = body.role;
    member.expiresAt = body.expiresAt as number;
  }
  next.tickets = next.tickets.filter((ticket) => ticket.memberId !== id);
  await room.save(next);
  room.peers.revoke(id);
  await room.schedule();
  return request.method === 'DELETE' ? new Response(null, { status: 204 }) : Response.json(publicMember(member));
}
export async function revokeInvite(room: PaintRoom, owner: MemberRecord, id: string) {
  requireOwner(owner);
  const next = structuredClone(room.required());
  if (!idPattern.test(id) || !next.invites.some((invite) => invite.id === id)) fail(404, 'invite-not-found');
  next.invites = next.invites.filter((invite) => invite.id !== id);
  await room.save(next);
  return new Response(null, { status: 204 });
}
