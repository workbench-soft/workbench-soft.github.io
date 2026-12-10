import {
  communityAction,
  communityEnabled,
  MODERATOR_READY_PATH,
  moderatorReadinessEnabled,
  type CommunityEnv,
} from './machine-community-path.ts';
import { customOwnerAction, customOwnerEnabled } from './machine-custom-owner-path.ts';
import { CUSTOM_SHARE_PATH } from './machine-custom-share-code.ts';
import { membershipOrigin } from './machine-member-cookie.ts';
import { PROFILE_PATH } from './machine-profile-credential.ts';
import { profileErasureEnabled } from './machine-profile-erasure-http.ts';
import { ingressSource } from './machine-profile-creation-source.ts';

type Limiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
export type ProfileIngressEnv = CommunityEnv & {
  PROFILE_ERASURE_ENABLED?: string;
  PROFILE_CREATION_ADMISSION_SECRET?: string;
  PROFILE_SOURCE_LIMIT?: Limiter;
  PROFILE_LOCATION_LIMIT?: Limiter;
};
const actions = new Set(['create', 'redeem', 'read', 'transfer', 'sign-out', 'revoke-others', 'personal-sync']);
const roomAction = /^\/games\/ws\/machine(?:-private)?\/[a-f0-9]{24}\/(?:profile-(?:link|unlink)|owner-recover)$/;

export function protectedProfileRoute(path: string, env: ProfileIngressEnv) {
  if (env.PROFILE_API_ENABLED !== '1') return false;
  if (roomAction.test(path)) return true;
  if (!path.startsWith(PROFILE_PATH + '/')) return false;
  if (path === MODERATOR_READY_PATH) return moderatorReadinessEnabled(env);
  if (communityAction(path)) return communityEnabled(env);
  if (customOwnerAction(path) || path === CUSTOM_SHARE_PATH) return customOwnerEnabled(env);
  const action = path.slice(PROFILE_PATH.length + 1);
  return actions.has(action) || (action === 'delete' && profileErasureEnabled(env));
}

function denied(status: 403 | 429 | 503) {
  const message = status === 429 ? 'Profile request limit reached. Try again later.' : 'Profile request unavailable.';
  return new Response(message, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      ...(status === 429 ? { 'Retry-After': '60' } : {}),
    },
  });
}

// Gate every enabled public route before any caller-selected Durable Object is resolved.
// Never use a caller-provided profile ID, cookie or transfer code as a rate-limit key.
export async function admitProfileIngress(request: Request, env: ProfileIngressEnv) {
  if (!protectedProfileRoute(new URL(request.url).pathname, env)) return;
  if (request.method !== 'POST' || !membershipOrigin(request)) return denied(403);
  try {
    const { PROFILE_SOURCE_LIMIT: source, PROFILE_LOCATION_LIMIT: location } = env;
    if (!source || !location) return denied(503);
    const key = await ingressSource(request, env.PROFILE_CREATION_ADMISSION_SECRET);
    if (!(await source.limit({ key })).success) return denied(429);
    if (!(await location.limit({ key: 'kinetic-profile-ingress-v1' })).success) return denied(429);
  } catch {
    return denied(503);
  }
}
