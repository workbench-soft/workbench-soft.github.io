import { describe, expect, it } from 'vitest';
import { TranslationStorage } from './machine-translate-fixture.ts';
import { RoomMembers, MEMBERS_KEY } from './machine-room-members.ts';
import { roleResponse } from './machine-private-roles.ts';
import { policyRoom } from './machine-room-policy-fixture.ts';
import { socketRole } from './machine-room-gate.ts';
import type { RoomRole } from './machine-member-capability.ts';

const room = 'https://games.workbench-soft.com/games/ws/machine-private/' + 'a'.repeat(24);

async function roleRoom() {
  const storage = new TranslationStorage();
  const members = new RoomMembers(storage);
  const owner = await members.issue('owner');
  const editor = await members.issue('editor');
  const viewer = await members.issue('viewer');
  const live = await policyRoom();
  const sockets = new Map<string, WebSocket>();
  for (const { member } of [owner, editor, viewer]) sockets.set(member.participantId, live.socket(member.role));
  for (const [id, ws] of sockets) {
    const peer = ws.deserializeAttachment() as { member: { participantId: string; role: RoomRole } };
    ws.serializeAttachment({ ...peer, member: { ...peer.member, participantId: id } });
  }
  const call = (token: string, action: 'role' | 'transfer', body: object, method = 'POST') =>
    roleResponse(
      new Request(room + '/' + action, {
        method,
        headers: { Origin: new URL(room).origin, Cookie: 'kinetic_member_v1=' + token },
        ...(method === 'POST' ? { body: JSON.stringify(body) } : {}),
      }),
      members,
      live.peers,
      action === 'transfer',
    );
  return { storage, members, owner, editor, viewer, sockets, call, live };
}

describe('Kinetic room roles (N04)', () => {
  it('lets the owner make an editor read-only and back, in one write, updating open sockets', async () => {
    const { storage, members, owner, editor, sockets, call, live } = await roleRoom();
    const writes = storage.writes;
    const response = await call(owner.token, 'role', { participantId: editor.member.participantId, role: 'viewer' });
    expect(response.status).toBe(200);
    expect(storage.writes).toBe(writes + 1);
    expect(Object.keys(storage.last)).toEqual([MEMBERS_KEY]);
    const ws = sockets.get(editor.member.participantId)!;
    expect(socketRole(ws)).toBe('viewer');
    expect(live.last(ws)).toEqual({ t: 'member', member: { ...editor.member, role: 'viewer' } });
    expect((await members.roster()).find((m) => m.participantId === editor.member.participantId)?.role).toBe('viewer');
    await call(owner.token, 'role', { participantId: editor.member.participantId, role: 'editor' });
    expect(socketRole(ws)).toBe('editor');
  });

  it('refuses non-owners, the owner role, self-demotion and unknown members', async () => {
    const { storage, owner, editor, viewer, call } = await roleRoom();
    const writes = storage.writes;
    const target = { participantId: viewer.member.participantId, role: 'editor' };
    expect((await call(editor.token, 'role', target)).status).toBe(403);
    expect((await call(viewer.token, 'role', { ...target, participantId: viewer.member.participantId })).status).toBe(
      403,
    );
    expect((await call(viewer.token, 'transfer', { participantId: viewer.member.participantId })).status).toBe(403);
    expect((await call(owner.token, 'role', { ...target, role: 'owner' })).status).toBe(409);
    expect(
      (await call(owner.token, 'role', { participantId: owner.member.participantId, role: 'viewer' })).status,
    ).toBe(409);
    expect((await call(owner.token, 'role', { ...target, participantId: crypto.randomUUID() })).status).toBe(409);
    expect((await call(owner.token, 'role', { participantId: 'nope', role: 'editor' })).status).toBe(400);
    expect((await call(owner.token, 'role', target, 'GET')).status).toBe(403);
    expect(storage.writes).toBe(writes);
  });

  it('transfers ownership atomically; the old owner stays as an editor', async () => {
    const { storage, members, owner, viewer, sockets, call } = await roleRoom();
    const writes = storage.writes;
    const response = await call(owner.token, 'transfer', { participantId: viewer.member.participantId });
    expect(response.status).toBe(200);
    expect(storage.writes).toBe(writes + 1);
    const roles = Object.fromEntries((await members.roster()).map((m) => [m.participantId, m.role]));
    expect(roles[viewer.member.participantId]).toBe('owner');
    expect(roles[owner.member.participantId]).toBe('editor');
    expect(socketRole(sockets.get(viewer.member.participantId)!)).toBe('owner');
    expect(socketRole(sockets.get(owner.member.participantId)!)).toBe('editor');
    expect((await call(owner.token, 'transfer', { participantId: owner.member.participantId })).status).toBe(403);
    expect((await call(viewer.token, 'transfer', { participantId: viewer.member.participantId })).status).toBe(409);
  });

  it('refuses a transfer to a revoked member', async () => {
    const { storage, members, owner, editor, call } = await roleRoom();
    await members.revoke(editor.member.participantId);
    const writes = storage.writes;
    expect((await call(owner.token, 'transfer', { participantId: editor.member.participantId })).status).toBe(409);
    expect(storage.writes).toBe(writes);
    expect((await members.roster()).filter((m) => m.role === 'owner')).toEqual([owner.member]);
  });
});
