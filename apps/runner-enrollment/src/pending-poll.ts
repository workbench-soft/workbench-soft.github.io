import { clientProof } from './browser-proof.ts';
import { json } from './http.ts';
import type { Session, Storage } from './types.ts';
export async function pendingPoll(request: Request, storage: Storage): Promise<Response | undefined> {
  if (request.method !== 'GET') return;
  const path = new URL(request.url).pathname;
  if (!/^\/v1\/enrollments\/[a-f0-9]{32}$/.test(path)) return;
  const session = await storage.get<Session>('session');
  if (!session || path !== `/v1/enrollments/${session.id}`) return;
  if (session.expiresAt <= Date.now()) return;
  if (session.stage !== 'pending' && session.stage !== 'awaiting' && session.stage !== 'exchanging') return;
  await clientProof(request, session);
  // GitHub I/O can take longer than a terminal poll's timeout. This read does not
  // mutate session state; only the serialized path may deliver a ready credential.
  return json({ status: 'pending' }, 202);
}
