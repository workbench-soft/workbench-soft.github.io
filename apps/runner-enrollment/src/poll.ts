import { clientProof } from './browser-proof.ts';
import { fail, json } from './http.ts';
import { GROUP, ORG, SESSION_MS, type Session, type Storage } from './types.ts';
export async function poll(request: Request, session: Session, storage: Storage) {
  await clientProof(request, session);
  if (session.stage === 'denied') return json({ status: 'denied', message: session.message }, 403);
  if (session.stage === 'consumed' || session.stage === 'online') {
    fail(
      410,
      'The enrollment credential was already delivered. Run the installer again if the connection was interrupted.',
    );
  }
  if (session.stage !== 'ready') return json({ status: 'pending' }, 202);
  const credential = session.credential;
  if (!credential || Date.parse(credential.expiresAt) <= Date.now() + 30000)
    fail(410, 'Enrollment credential expired. Run the installer again.');
  session.stage = 'consumed';
  session.expiresAt = Date.now() + SESSION_MS;
  delete session.credential;
  await storage.put('session', session);
  await storage.setAlarm(session.expiresAt);
  return json({
    status: 'ready',
    org: ORG,
    ...credential,
    runnerGroup: GROUP,
    login: session.login,
    runnerName: session.runnerName,
  });
}
