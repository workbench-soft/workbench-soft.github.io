import { blueprintHash } from '../src/shared/machine-checkpoint.ts';
import { RUN_CONTROLS_KEY, type RunControlRecord } from './machine-run-control-record.ts';
import { forkRecord } from '../src/shared/machine-fork-design.ts';
import { membershipOrigin, memberCookieHeader } from './machine-member-cookie.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import { readForkBody } from './machine-fork-body.ts';
import { roomWrites } from './machine-room-storage.ts';
import { generatedAdmissionIssue } from './machine-generated-admission.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

const headers = { 'Cache-Control': 'no-store' };

export async function bootstrapFork(
  request: Request,
  members: RoomMembers,
  session: MachineRoomSession,
  admit = generatedAdmissionIssue,
) {
  const path = new URL(request.url).pathname.replace(/\/bootstrap-fork$/, '');
  const route = privateRoomRoute(path);
  if (!route || route.action || request.method !== 'POST' || !membershipOrigin(request)) {
    return new Response('Forbidden', { status: 403, headers });
  }
  if ((await members.roster()).length || session.record.rev !== 0 || session.record.won) {
    return new Response('Room already exists', { status: 409, headers });
  }
  let record;
  try {
    record = forkRecord(await readForkBody(request));
  } catch {
    return new Response('Invalid blueprint', { status: 400, headers });
  }
  if (!record) return new Response('Blueprint violates current mission rules', { status: 400, headers });
  const issue = await admit(record.level);
  if (issue) return new Response(issue, { status: 422, headers });
  // The constructor may already have saved controls for the default blueprint.
  // The new owner, imported design, and matching controls must commit together.
  const controls: RunControlRecord = {
    schemaVersion: 1,
    designRev: record.rev,
    blueprintHash: await blueprintHash(record),
    controlRev: 0,
    speed: 1,
    receipts: [],
  };
  const issued = await members.issue('owner', { ...roomWrites(record), [RUN_CONTROLS_KEY]: controls });
  await session.load();
  return Response.json(
    { room: route.room, member: issued.member },
    { status: 201, headers: { ...headers, 'Set-Cookie': memberCookieHeader(path, issued.token) } },
  );
}
