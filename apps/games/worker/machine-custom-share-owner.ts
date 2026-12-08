import { isCustomShareMode } from '../src/shared/machine-custom-share-mode.ts';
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
  const hasMode = Object.hasOwn(body, 'mode');
  const mode = hasMode ? body.mode : 'player';
  if (Object.keys(body).length !== (hasMode ? 3 : 2) || !isRevisionId(body.revisionId) || !isCustomShareMode(mode))
    return ownerError(400, 'Invalid revision ID or share mode');
  if (action === 'custom-revoke-share') {
    const revoked = await shares.revoke(body.revisionId, now, mode);
    return revoked
      ? Response.json({ revoked: true }, { headers: CUSTOM_OWNER_HEADERS })
      : ownerError(404, 'Revision not found');
  }
  const share = await shares.issue(body.revisionId, now, mode);
  if (!share) return ownerError(404, 'Revision not found');
  return Response.json(
    {
      mode: share.mode,
      revisionId: share.revisionId,
      code: profileId + '.' + share.token,
      expiresAt: share.expiresAt,
    },
    { status: 201, headers: CUSTOM_OWNER_HEADERS },
  );
}
