import { browserProof, cookie, cookieValue } from './browser-proof.ts';
import { hash, randomSecret, same } from './crypto.ts';
import { fail, textBody } from './http.ts';
import { authorizationUrl } from './oauth.ts';
import { escape, page } from './page.ts';
import { ORIGIN, type Env, type Session, type Storage } from './types.ts';
export async function consent(request: Request, session: Session, storage: Storage) {
  if (session.stage !== 'pending') fail(409, 'This sign-in has already started. Return to the installer.');
  let secret = cookieValue(request, session.id);
  if (session.browserHash) await browserProof(request, session);
  else {
    secret = randomSecret();
    session.browserHash = await hash(secret);
    await storage.put('session', session);
  }
  const os = session.platform === 'osx' ? 'macOS' : 'Windows';
  return page(
    'Connect this computer',
    `<p>Add a trusted computer to the Workbench Soft CI fleet.</p>
<section class="machine" aria-label="Computer to connect"><dl><dt>Computer</dt><dd><strong>${escape(session.machineName)}</strong></dd>
<dt>System</dt><dd>${os} · ${session.arch === 'arm64' ? 'ARM64' : 'Intel / AMD 64-bit'}</dd>
<dt>Access</dt><dd>workbench-soft · private repositories</dd></dl></section>
<p class="notice">Only continue if you started the installer yourself on this computer. Connecting allows trusted organization workflows to execute code on it.</p>
<form method="post" action="/authorize/${session.id}"><input type="hidden" name="csrf" value="${escape(secret)}">
<label><input type="checkbox" name="consent" value="connect" required><span>I ran the installer on <strong>${escape(session.machineName)}</strong> and authorize this computer to run Workbench Soft jobs.</span></label>
<button type="submit">Continue with GitHub</button></form>
<p>Sign in as an active workbench-soft member. GitHub handles your password, two-factor authentication and organization SSO.</p>`,
    200,
    { 'Set-Cookie': cookie(session.id, secret) },
  );
}
export async function startLogin(request: Request, env: Env, session: Session, storage: Storage) {
  if (session.stage !== 'pending' || request.headers.get('Origin') !== ORIGIN)
    fail(403, 'Start sign-in from the installer page.');
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/x-www-form-urlencoded') {
    fail(415, 'Use the connection form to continue.');
  }
  const browser = await browserProof(request, session);
  const form = new URLSearchParams(await textBody(request));
  if (
    form.getAll('csrf').length !== 1 ||
    !same(form.get('csrf') ?? '', browser) ||
    form.getAll('consent').length !== 1 ||
    form.get('consent') !== 'connect'
  )
    fail(403, 'Confirm this computer before continuing.');
  const state = `${session.id}.${randomSecret()}`;
  session.verifier = randomSecret();
  session.stateHash = await hash(state);
  session.stage = 'awaiting';
  const url = await authorizationUrl(env, state, session.verifier);
  await storage.put('session', session);
  return new Response(null, { status: 303, headers: { Location: url } });
}
