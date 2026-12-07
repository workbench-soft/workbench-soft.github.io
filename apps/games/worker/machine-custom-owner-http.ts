import { membershipOrigin } from './machine-member-cookie.ts';
import { profileCookie, validProfileId } from './machine-profile-credential.ts';
import { CUSTOM_OWNER_HEADERS, ownerError, type CustomOwnerAction } from './machine-custom-owner-path.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { reserveCustomVerification } from './machine-custom-owner-quota.ts';
import { CustomPublicationStore, CustomPublicationCapacityError } from './machine-custom-publication-store.ts';
import { InvalidCustomSubmission } from './machine-custom-publication-verify.ts';
import { isRevisionId } from './machine-custom-publication-record.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import type { RoomQueue } from './machine-room-queue.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { CustomShareStore } from './machine-custom-share-store.ts';
import { respondToShareOwner } from './machine-custom-share-owner.ts';
import { sharedRevisionResponse } from './machine-custom-share-http.ts';

export class CustomOwnerHttp {
  private readonly publications: CustomPublicationStore;
  private readonly shares: CustomShareStore;
  private active = false;
  private sharing = false;

  constructor(
    private readonly storage: RoomStorage,
    private readonly now = Date.now,
  ) {
    this.publications = new CustomPublicationStore(storage);
    this.shares = new CustomShareStore(storage, this.publications);
  }

  async shared(request: Request, queue: RoomQueue) {
    if (this.active || this.sharing) return ownerError(429, 'Custom mission service is busy');
    this.sharing = true;
    try {
      return await queue.run(() => sharedRevisionResponse(request, this.shares));
    } finally {
      this.sharing = false;
    }
  }

  async respond(
    request: Request,
    profileId: string,
    action: CustomOwnerAction,
    sessions: ProfileSessions,
    queue: RoomQueue,
  ) {
    if (!validProfileId(profileId) || request.method !== 'POST' || !membershipOrigin(request))
      return ownerError(403, 'Forbidden');
    const credential = profileCookie(request);
    if (credential?.profileId !== profileId) return ownerError(403, 'Profile access denied');
    if (this.active) return ownerError(429, 'Custom mission verification is busy');
    this.active = true;
    try {
      // Read before entering the profile queue so a stalled upload cannot block
      // unrelated profile operations. Authenticate inside the queue before any write.
      const body = await readCustomOwnerBody(request, action === 'custom-submit' ? undefined : 1024).catch(
        () => undefined,
      );
      return await queue.run(async () => {
        if (!(await sessions.authenticate(credential.token))) return ownerError(403, 'Profile access denied');
        if (!body) return ownerError(400, 'Invalid, oversized or timed-out submission');
        if (body.expectedProfileId !== profileId) return ownerError(409, 'Profile session changed');
        if (action === 'custom-availability' || action === 'custom-list') {
          if (Object.keys(body).length !== 1) return ownerError(400, 'Invalid library or availability envelope');
          if (action === 'custom-list')
            return Response.json({ revisions: await this.publications.list() }, { headers: CUSTOM_OWNER_HEADERS });
          return Response.json({ enabled: true, profileId }, { headers: CUSTOM_OWNER_HEADERS });
        }
        if (action === 'custom-share' || action === 'custom-revoke-share')
          return respondToShareOwner(action, profileId, body, this.shares, this.now());
        const field = action === 'custom-read' ? 'revisionId' : 'submission';
        if (Object.keys(body).length !== 2 || !Object.hasOwn(body, field))
          return ownerError(400, 'Invalid submission envelope');
        if (action === 'custom-read') {
          if (!isRevisionId(body.revisionId)) return ownerError(400, 'Invalid revision ID');
          const revision = await this.publications.read(body.revisionId);
          return revision
            ? Response.json({ revision }, { headers: CUSTOM_OWNER_HEADERS })
            : ownerError(404, 'Revision not found');
        }
        if (!(await reserveCustomVerification(this.storage, this.now())))
          return ownerError(429, 'Wait before submitting another verification');
        const result = await this.publications.submit(body.submission, request.signal);
        if (result.kind === 'trivial' || result.kind === 'unsolved')
          return Response.json({ kind: result.kind }, { status: 422, headers: CUSTOM_OWNER_HEADERS });
        return Response.json(result, {
          status: result.kind === 'stored' ? 201 : 200,
          headers: CUSTOM_OWNER_HEADERS,
        });
      });
    } catch (error) {
      if (error instanceof InvalidCustomSubmission) return ownerError(422, 'Invalid player attempt or mission');
      if (error instanceof CustomPublicationCapacityError) return ownerError(429, 'Custom revision limit reached');
      return ownerError(503, 'Custom mission verification unavailable');
    } finally {
      this.active = false;
    }
  }
}
