import { membershipOrigin } from './machine-member-cookie.ts';
import { profileCookie, validProfileId } from './machine-profile-credential.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { communityAction, communityEnabled, type CommunityEnv } from './machine-community-path.ts';
import { authenticateCommunityProfile, forwardCommunity, ownerRevision } from './machine-community-forward.ts';
import { CUSTOM_OWNER_HEADERS, ownerError } from './machine-custom-owner-path.ts';
import { isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';
import { COMMUNITY_REPORT_LIMIT, isReportReason, isReviewState } from '../src/shared/machine-community-rules.ts';

export async function routeCommunity(request: Request, binding: DurableObjectNamespace, env: CommunityEnv) {
  const action = communityAction(new URL(request.url).pathname);
  if (!action) return ownerError(404, 'Not found');
  if (!communityEnabled(env)) {
    if (
      action === 'list' &&
      request.method === 'POST' &&
      membershipOrigin(request) &&
      request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() === 'application/json'
    )
      return Response.json({ disabled: true }, { headers: CUSTOM_OWNER_HEADERS });
    return ownerError(404, 'Not found');
  }
  if (request.method !== 'POST' || !membershipOrigin(request)) return ownerError(403, 'Forbidden');
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return ownerError(415, 'Expected JSON');
  try {
    const body = await readCustomOwnerBody(request, 1024);
    const count = Object.keys(body).length;
    if (action === 'list')
      return count === 0 ? await forwardCommunity(binding, action, {}) : ownerError(400, 'Invalid request');
    if (action === 'read')
      return count === 1 && isCustomRevisionId(body.listingId)
        ? await forwardCommunity(binding, action, { listingId: body.listingId })
        : ownerError(400, 'Invalid listing ID');
    const credential = profileCookie(request);
    if (!credential) return ownerError(403, 'Profile access denied');
    const profileId = credential.profileId;
    if (body.expectedProfileId !== profileId) return ownerError(409, 'Profile session changed');
    if (action === 'review' || action === 'review-read' || action === 'decide') {
      if (!validProfileId(env.COMMUNITY_MODERATOR_PROFILE_ID) || env.COMMUNITY_MODERATOR_PROFILE_ID !== profileId)
        return ownerError(403, 'Moderator access denied');
    }
    if (!(await authenticateCommunityProfile(binding, credential))) return ownerError(403, 'Profile access denied');
    if (action === 'owner-list' || action === 'review')
      return count === 1 ? await forwardCommunity(binding, action, { profileId }) : ownerError(400, 'Invalid request');
    if (action === 'submit') {
      if (count !== 2 || !isCustomRevisionId(body.revisionId)) return ownerError(400, 'Invalid revision ID');
      const response = await ownerRevision(request, binding, credential, body.revisionId);
      if (!response.ok) return ownerError(response.status, 'Verified owner revision unavailable');
      const value: unknown = await response.json();
      if (!isMissionRecord(value)) return ownerError(503, 'Invalid owner revision');
      return await forwardCommunity(binding, action, {
        profileId,
        revisionId: body.revisionId,
        revision: value.revision,
      });
    }
    if (!isCustomRevisionId(body.listingId)) return ownerError(400, 'Invalid listing ID');
    const common = { profileId, listingId: body.listingId };
    if (action === 'review-read' && count === 2) return await forwardCommunity(binding, action, common);
    if (action === 'withdraw' && count === 2) return await forwardCommunity(binding, action, common);
    if (action === 'report' && count === 3 && isReportReason(body.reason))
      return await forwardCommunity(binding, action, { ...common, reason: body.reason });
    if (
      action === 'decide' &&
      count === 5 &&
      isReviewState(body.expectedState) &&
      (body.decision === 'approved' || body.decision === 'rejected') &&
      typeof body.expectedReports === 'number' &&
      Number.isInteger(body.expectedReports) &&
      body.expectedReports >= 0 &&
      body.expectedReports <= COMMUNITY_REPORT_LIMIT
    )
      return await forwardCommunity(binding, action, {
        ...common,
        decision: body.decision,
        expectedState: body.expectedState,
        expectedReports: body.expectedReports,
      });
    return ownerError(400, 'Invalid request');
  } catch {
    return ownerError(503, 'Community service unavailable');
  }
}
