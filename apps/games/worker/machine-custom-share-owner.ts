import { isRevisionId } from './machine-custom-publication-record.ts';
import { CUSTOM_OWNER_HEADERS, ownerError } from './machine-custom-owner-path.ts';
import type { CustomShareStore } from './machine-custom-share-store.ts';

export async function respondToShareOwner(
  action: 'custom-share' | 'custom-revoke-share',
  profileId: string,
  body: Record<string, unknown>,
  shares: CustomShareStore,
  now: number,
) {
  if (Object.keys(body).length !== 2 || !isRevisionId(body.revisionId))
    return ownerError(400, 'Invalid revision ID');
  if (action === 'custom-revoke-share') {
    const revoked = await shares.revoke(body.revisionId, now);
    return revoked
      ? Response.json({ revoked: true }, { headers: CUSTOM_OWNER_HEADERS })
      : ownerError(404, 'Revision not found');
  }
  const share = await shares.issue(body.revisionId, now);
  if (!share) return ownerError(404, 'Revision not found');
  return Response.json(
    {
      mode: 'player',
      revisionId: share.revisionId,
      code: profileId + '.' + share.token,
      expiresAt: share.expiresAt,
    },
    { status: 201, headers: CUSTOM_OWNER_HEADERS },
  );
}
