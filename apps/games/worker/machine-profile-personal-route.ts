import { SYNC_BYTES } from '../src/kinetic/progress-sync-merge.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import type { ProfileCredential } from './machine-profile-credential.ts';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

// Check the public sync body before forwarding only the progress document to the profile.
export async function personalSyncBody(request: Request, cookie: ProfileCredential): Promise<string | Response> {
  let input: Record<string, unknown>;
  try {
    input = await readCustomOwnerBody(request, SYNC_BYTES + 1024);
  } catch (error) {
    // The app offers a backup file instead when the profile refuses progress as too large.
    if (error instanceof Error && /too large/i.test(error.message))
      return new Response('Progress too large to sync', { status: 413, headers });
    return new Response('Invalid profile progress request', { status: 400, headers });
  }
  if (input.expectedProfileId !== cookie.profileId)
    return new Response('Profile session changed; refresh before continuing', { status: 409, headers });
  return JSON.stringify({ progress: input.progress });
}
