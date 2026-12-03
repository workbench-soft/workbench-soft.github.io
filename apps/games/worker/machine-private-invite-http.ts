import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import { inviteRole, type PrivateInvites } from './machine-private-invites.ts';
import { privateMember, privateMembershipResponse } from './machine-private-admission.ts';
import type { RoomMembers } from './machine-room-members.ts';

const denied = () => new Response('Private room access denied', { status: 403 });
const noStore = { 'Cache-Control': 'no-store' };

async function body(request: Request): Promise<Record<string, unknown>> {
  try {
    const raw = await request.text();
    if (raw.length > 1024) return {};
    const value: unknown = JSON.parse(raw);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch {
    // Reject malformed invitations without modifying room state.
  }
  return {};
}

export async function inviteResponse(request: Request, members: RoomMembers, invites: PrivateInvites) {
  if (request.method !== 'POST' || (await privateMember(request, members))?.role !== 'owner') return denied();
  const { role } = await body(request);
  if (!inviteRole(role)) return new Response('Invalid invitation role', { status: 400 });
  const invite = await invites.create(role);
  return invite
    ? Response.json(invite, { status: 201, headers: noStore })
    : new Response('Invitation limit reached', { status: 429 });
}

export async function joinPrivateRoom(request: Request, members: RoomMembers, invites: PrivateInvites) {
  if (request.method !== 'POST' || !membershipOrigin(request)) return denied();
  if (memberCookie(request) !== undefined) return privateMembershipResponse(request, members);
  const { invite } = await body(request);
  const issued = await invites.redeem(invite);
  if (!issued) return denied();
  const path = new URL(request.url).pathname.replace(/\/membership$/, '');
  const headers = new Headers(noStore);
  headers.set('Set-Cookie', memberCookieHeader(path, issued.token));
  return Response.json(issued.member, { status: 201, headers });
}
