import { limits } from '../src/protocol';
import type { PaintRoom } from './room';
import { hash, jsonBody, tokenPattern } from './bytes';
import { exactKeys, fail } from './errors';
import type { MemberRecord } from './record';
import { authorizeCapability } from './capability';
const day = 24 * 60 * 60 * 1000;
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
