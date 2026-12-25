import { base64url, digest } from './crypto.ts';
import { fail } from './http.ts';
import { ORIGIN, type Env } from './types.ts';
export async function authorizationUrl(env: Env, state: string, verifier: string) {
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID!,
    redirect_uri: `${ORIGIN}/oauth/callback`,
    state,
    code_challenge: base64url(await digest(verifier)),
    code_challenge_method: 'S256',
    allow_signup: 'false',
  }).toString();
  return url.href;
}
export async function exchange(env: Env, code: string, verifier: string) {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      code_verifier: verifier,
      redirect_uri: `${ORIGIN}/oauth/callback`,
    }),
    signal: AbortSignal.timeout(8000),
    // Never follow redirects carrying GitHub credentials; reject non-2xx below.
    redirect: 'manual',
  });
  if (!response.ok) fail(503, 'GitHub sign-in is unavailable. Run the installer again.');
  const result = (await response.json()) as { access_token?: unknown; error?: unknown };
  if (result.error || typeof result.access_token !== 'string' || !result.access_token) {
    fail(
      403,
      'GitHub sign-in did not complete. Check your account and organization SSO, then run the installer again.',
    );
  }
  return result.access_token;
}
