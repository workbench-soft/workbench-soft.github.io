import { browserProof, cookie } from './browser-proof.ts';
import { hash, same } from './crypto.ts';
import { enroll } from './enroll.ts';
import { fail, Failure } from './http.ts';
import { exchange } from './oauth.ts';
import { escape, page } from './page.ts';
import type { Env, Session, Storage } from './types.ts';
export async function callback(request: Request, env: Env, session: Session, storage: Storage) {
  await browserProof(request, session);
  const params = new URL(request.url).searchParams;
  const state = params.get('state') ?? '';
  if (
    session.stage !== 'awaiting' ||
    !session.stateHash ||
    params.getAll('state').length !== 1 ||
    !same(await hash(state), session.stateHash)
  )
    fail(403, 'This sign-in has expired or already been used. Run the installer again.');
  const verifier = session.verifier!;
  session.stage = 'exchanging';
  delete session.verifier;
  delete session.stateHash;
  await storage.put('session', session);
  try {
    const code = params.get('code') ?? '';
    if (params.has('error') || params.getAll('code').length !== 1 || !/^[A-Za-z0-9_-]{1,256}$/.test(code)) {
      fail(403, 'GitHub sign-in was cancelled. Run the installer again when ready.');
    }
    const userToken = await exchange(env, code, verifier);
    Object.assign(session, await enroll(env, session, userToken));
    if (session.expiresAt <= Date.now()) fail(410, 'Enrollment expired. Run the installer again.');
    session.stage = 'ready';
    await storage.put('session', session);
    return page(
      'Computer approved',
      `<p>Signed in as <strong>${escape(session.login!)}</strong>.</p>
<p>Return to the terminal on <strong>${escape(session.machineName)}</strong>. Installation will continue automatically.</p>
<p>You can close this tab.</p>`,
      200,
      { 'Set-Cookie': cookie(session.id, '', 0) },
    );
  } catch (error) {
    session.stage = 'denied';
    delete session.credential;
    session.message =
      error instanceof Failure ? error.message : 'GitHub could not verify enrollment. Run the installer again.';
    await storage.put('session', session);
    return page(
      'Computer was not connected',
      `<p>${escape(session.message)}</p><p>Return to the terminal for the next step.</p>`,
      error instanceof Failure ? error.status : 503,
      { 'Set-Cookie': cookie(session.id, '', 0) },
    );
  }
}
