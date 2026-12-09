import type { PaintRoom } from './room';
import { authorize, requireOwner } from './auth';
import { jsonBody } from './bytes';
import { fail } from './errors';
import { reserve, join, createInvite, revokeInvite, manageMember } from './membership';
import { publicMember } from './record';
import { assetResponse } from './assets';
import { admitSocket, issueTicket } from './tickets';
import { commit } from './commit';
import { limits } from '../src/protocol';
import { removeRoom } from './maintenance';
import { generation } from './generation';
import { generationRecovery } from './generation-recovery';
import { generationOutcome } from './generation-outcome';

export async function route(room: PaintRoom, request: Request) {
  const path = new URL(request.url).pathname;
  if (path === '/v1/rooms' && request.method === 'POST') return reserve(room, request);
  const record = room.required();
  const root = '/v1/rooms/' + record.room;
  if (!path.startsWith(root)) fail(404, 'not-found');
  const action = path.slice(root.length);
  if (
    action !== '/socket' &&
    (record.documentVersion === 3) !== (request.headers.get('X-Paint-Document-Version') === '3')
  )
    fail(409, 'document-version-conflict');
  if (action === '/join' && request.method === 'POST') return join(room, request);
  if (action === '/socket') return admitSocket(room, request);
  const member = await authorize(record, request);
  if (action === '/generations/outcome' && request.method === 'POST')
    return Response.json(
      await generationOutcome(room, member, await jsonBody(request, Math.ceil(limits.documentBytes / 3) * 4 + 1024)),
    );
  if (action === '/generations' && request.method === 'POST')
    return Response.json(
      await generation(room, member, await jsonBody(request, Math.ceil(limits.documentBytes / 3) * 4 + 1024)),
    );
  if (action === '/generations' || action.startsWith('/generations/'))
    return generationRecovery(room, member, request, action.slice('/generations'.length));
  if (action === '/session' && request.method === 'GET') return room.info(member);
  if (action === '/state' && request.method === 'GET') {
    if (!record.initialized) fail(409, 'not-initialized');
    return Response.json(room.state(member));
  }
  if (action === '/tickets' && request.method === 'POST') return issueTicket(room, request, member);
  if (action.startsWith('/assets/')) return assetResponse(room, request, member, action.slice('/assets/'.length));
  if (action === '/initialize' && request.method === 'POST')
    return Response.json(
      await commit(room, member, await jsonBody(request, Math.ceil(limits.documentBytes / 3) * 4 + 1024), 'initialize'),
    );
  if (action === '/commits' && request.method === 'POST')
    return Response.json(
      await commit(room, member, await jsonBody(request, Math.ceil(limits.updateBytes / 3) * 4 + 1024), 'commit'),
    );
  if (action === '/checkpoint' && request.method === 'POST')
    return Response.json(await commit(room, member, await jsonBody(request), 'checkpoint'));
  if (action === '/invites' && request.method === 'POST') return createInvite(room, request, member);
  if (action === '/invites' && request.method === 'GET') {
    requireOwner(member);
    return Response.json({
      v: 1,
      invites: record.invites
        .filter((invite) => invite.expiresAt > Date.now())
        .map(({ id, role, expiresAt }) => ({ id, role, expiresAt })),
    });
  }
  if (action.startsWith('/invites/') && request.method === 'DELETE')
    return revokeInvite(room, member, action.slice('/invites/'.length));
  if (action === '/members' && request.method === 'GET') {
    requireOwner(member);
    return Response.json({
      v: 1,
      members: record.members.filter((value) => value.expiresAt > Date.now()).map(publicMember),
    });
  }
  if (action.startsWith('/members/') && ['DELETE', 'PATCH'].includes(request.method))
    return manageMember(room, request, member, action.slice('/members/'.length));
  if (!action && request.method === 'DELETE') {
    requireOwner(member);
    return removeRoom(room, (await jsonBody(request)).expectedRevision);
  }
  fail(404, 'not-found');
}
