import { SYNC_BYTES } from '../src/kinetic/progress-sync-merge.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { ProfileErasedError, type ProfilePersonal } from './machine-profile-personal.ts';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const tooLarge = /too large|too many/i;

// The caller has authenticated the profile session. Returns the merged personal document.
export async function personalSyncResponse(request: Request, personal: ProfilePersonal) {
  let input: Record<string, unknown>;
  try {
    input = await readCustomOwnerBody(request, SYNC_BYTES + 1024);
  } catch (error) {
    return error instanceof Error && tooLarge.test(error.message)
      ? new Response('Progress too large to sync', { status: 413, headers })
      : new Response('Invalid profile progress', { status: 400, headers });
  }
  try {
    return Response.json({ progress: await personal.sync(input.progress) }, { headers });
  } catch (error) {
    if (error instanceof ProfileErasedError) return new Response('Profile erased', { status: 410, headers });
    if (error instanceof Error && tooLarge.test(error.message))
      return new Response('Progress too large to sync', { status: 413, headers });
    return new Response('Invalid profile progress', { status: 400, headers });
  }
}
