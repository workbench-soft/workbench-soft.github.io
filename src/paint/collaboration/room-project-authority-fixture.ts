import type { Member } from '../../../apps/paint/src/protocol';

export function roomProjectAuthorityFixture(
  documentVersion: 1 | 2,
  flags: { failJoinAfterAccept: boolean },
  state: () => { initialized: boolean; revision: number },
) {
  const members = new Map<string, Member>();
  const invite = 'b'.repeat(64);
  let room = '',
    name = '',
    used = false;
  const version = { documentVersion, ...(documentVersion === 2 ? { epoch: 1 } : {}) };
  const info = (member: Member) => ({ v: 1, room, name, ...state(), ...version, member });
  return {
    members,
    invite,
    version,
    info,
    reserve(body: { documentVersion?: number; room: string; name: string; token: string }) {
      if ((body.documentVersion ?? 1) !== documentVersion) return new Response(null, { status: 409 });
      room = body.room;
      name = body.name;
      if (!members.has(body.token))
        members.set(body.token, { id: crypto.randomUUID(), role: 'owner', expiresAt: Date.now() + 86400000 });
      return Response.json(info(members.get(body.token)!));
    },
    join(body: { token: string; invite: string }) {
      if (!members.has(body.token)) {
        if (used || body.invite !== invite) return new Response(null, { status: 403 });
        used = true;
        members.set(body.token, { id: crypto.randomUUID(), role: 'editor', expiresAt: Date.now() + 86400000 });
      }
      if (flags.failJoinAfterAccept) {
        flags.failJoinAfterAccept = false;
        throw new Error('Response interrupted');
      }
      return Response.json(info(members.get(body.token)!));
    },
  };
}
