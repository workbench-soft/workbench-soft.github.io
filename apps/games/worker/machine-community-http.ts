import { CommunityStorage } from './machine-community-storage.ts';
import { CommunityReview } from './machine-community-review.ts';
import { CommunityCatalog } from './machine-community-catalog.ts';
import { COMMUNITY_ORIGIN, type CommunityEnv, communityEnabled } from './machine-community-path.ts';
import { CUSTOM_OWNER_HEADERS, ownerError } from './machine-custom-owner-path.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { validProfileId } from './machine-profile-credential.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';
import { decodeCustomRevision } from './machine-custom-publication-record.ts';
import { COMMUNITY_REPORT_LIMIT, isReportReason, isReviewState } from '../src/shared/machine-community-rules.ts';
import type { CommunityBackend } from './machine-community-retention.ts';
import { COMMUNITY_ERASE_PATH, type CommunityProfileGuard } from './machine-community-profile-guard.ts';

function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: CUSTOM_OWNER_HEADERS });
}

export class CommunityHttp {
  private readonly review: CommunityReview;
  private readonly catalog: CommunityCatalog;
  private active = 0;

  private readonly storage: CommunityStorage;

  constructor(
    storage: CommunityBackend,
    private readonly profileGuard: CommunityProfileGuard,
  ) {
    this.storage = new CommunityStorage(storage);
    this.review = new CommunityReview(this.storage, profileGuard);
    this.catalog = new CommunityCatalog(this.storage);
  }

  alarm() {
    return this.storage.alarm();
  }

  async respond(request: Request, env: CommunityEnv) {
    const url = new URL(request.url);
    if (url.origin !== COMMUNITY_ORIGIN || request.method !== 'POST') return ownerError(404, 'Not found');
    if (url.pathname !== COMMUNITY_ERASE_PATH && !communityEnabled(env)) return ownerError(404, 'Not found');
    if (this.active >= 8) return ownerError(429, 'Community service busy');
    this.active++;
    try {
      const action = url.pathname.slice(1);
      const body = await readCustomOwnerBody(request, action === 'submit' ? undefined : 1024);
      if (url.pathname === COMMUNITY_ERASE_PATH) {
        if (Object.keys(body).length !== 1 || !validProfileId(body.profileId))
          return ownerError(400, 'Invalid profile');
        await this.storage.eraseProfile(body.profileId, this.profileGuard);
        return new Response(null, { status: 204, headers: CUSTOM_OWNER_HEADERS });
      }
      if (action === 'list') return json({ listings: await this.catalog.list() });
      if (action === 'read' && isCustomRevisionId(body.listingId)) {
        const revision = await this.catalog.read(body.listingId);
        return revision ? json({ revision }) : ownerError(404, 'Listing unavailable');
      }
      if (!validProfileId(body.profileId)) return ownerError(403, 'Profile access denied');
      if (action === 'owner-list') return json({ listings: await this.catalog.ownerListings(body.profileId) });
      if (action === 'submit' && isCustomRevisionId(body.revisionId)) {
        const revision = await decodeCustomRevision(body.revision, body.revisionId);
        return json(await this.review.submit(body.profileId, body.revisionId, { read: async () => revision }), 201);
      }
      if (action === 'review' || action === 'review-read' || action === 'decide') {
        if (body.profileId !== env.COMMUNITY_MODERATOR_PROFILE_ID) return ownerError(403, 'Moderator access denied');
        if (action === 'review') return json({ listings: await this.catalog.reviewQueue() });
      }
      if (!isCustomRevisionId(body.listingId)) return ownerError(400, 'Invalid listing ID');
      if (action === 'review-read') {
        const review = await this.catalog.reviewRead(body.listingId);
        return review ? json(review) : ownerError(404, 'Review unavailable');
      }
      if (action === 'withdraw')
        return (await this.review.withdraw(body.profileId, body.listingId))
          ? json({ withdrawn: true })
          : ownerError(404, 'Listing unavailable');
      if (action === 'report' && isReportReason(body.reason))
        return json({ result: await this.review.report(body.profileId, body.listingId, body.reason) });
      if (
        action === 'decide' &&
        isReviewState(body.expectedState) &&
        (body.decision === 'approved' || body.decision === 'rejected') &&
        typeof body.expectedReports === 'number' &&
        Number.isInteger(body.expectedReports) &&
        body.expectedReports >= 0 &&
        body.expectedReports <= COMMUNITY_REPORT_LIMIT
      )
        return (await this.review.decide(body.listingId, body.decision, body.expectedReports, body.expectedState))
          ? json({ decided: true })
          : ownerError(409, 'Review changed; reload before deciding');
      return ownerError(400, 'Invalid request');
    } catch {
      return ownerError(422, 'Community request could not be processed');
    } finally {
      this.active--;
    }
  }
}
