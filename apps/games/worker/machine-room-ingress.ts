import { ingressSource } from './machine-profile-creation-source.ts';

type Limiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
export type RoomIngressEnv = { ROOM_CREATE_LIMIT?: Limiter; PROFILE_CREATION_ADMISSION_SECRET?: string };

// Each new private room or fork writes about 8 Durable Object rows from the shared daily quota.
const CREATE = /^\/games\/ws\/machine-private\/(?:create|fork)$/;
export const ROOM_CREATE_LIMITED = 'room-create-limit';

function refused(status: 429 | 503) {
  return new Response(status === 429 ? ROOM_CREATE_LIMITED : 'room-create-unavailable', {
    status,
    headers: { 'cache-control': 'no-store', ...(status === 429 ? { 'retry-after': '60' } : {}) },
  });
}

/**
 * Limits private room creation and forks per source network before a room object is created.
 * The key is an HMAC of the network under the admission secret; the raw address is never kept.
 * Local Workers have no admission secret and skip the limit; production verifies both after deploy.
 */
export async function admitRoomCreation(request: Request, env: RoomIngressEnv): Promise<Response | undefined> {
  if (request.method !== 'POST' || !CREATE.test(new URL(request.url).pathname)) return;
  const limiter = env.ROOM_CREATE_LIMIT;
  if (!limiter || env.PROFILE_CREATION_ADMISSION_SECRET === undefined) return;
  try {
    const key = await ingressSource(request, env.PROFILE_CREATION_ADMISSION_SECRET);
    if (!(await limiter.limit({ key: 'room-create-v1:' + key })).success) return refused(429);
  } catch {
    return refused(503);
  }
}
