import { DurableObject } from 'cloudflare:workers';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { ProfilePersonal } from './machine-profile-personal.ts';
import { ProfileErasure } from './machine-profile-erasure.ts';
import { profileErasureEnabled, profileErasureResponse } from './machine-profile-erasure-http.ts';
import { eraseRegisteredProfileRooms, roomErasureTarget } from './machine-profile-room-erasure.ts';
import {
  communityProfileGuard,
  communityProfileStatus,
  eraseProfileCommunity,
  PROFILE_COMMUNITY_STATUS,
} from './machine-community-profile-guard.ts';
import { PROFILE_PATH, validProfileId } from './machine-profile-credential.ts';
import { profileResponse } from './machine-profile-http.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { CustomOwnerHttp } from './machine-custom-owner-http.ts';
import { CUSTOM_SHARE_INTERNAL_PATH } from './machine-custom-share-code.ts';
import { customOwnerEnabled, isCustomOwnerAction, ownerError } from './machine-custom-owner-path.ts';
import { internalProfileResponse, PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { CommunityHttp } from './machine-community-http.ts';
import { COMMUNITY_OBJECT_NAME, COMMUNITY_ORIGIN, type CommunityEnv } from './machine-community-path.ts';
import { CREATION_OBJECT_NAME, CREATION_ORIGIN, ProfileCreationHttp } from './machine-profile-creation-http.ts';

export class MachineProfile extends DurableObject<Env> {
  private readonly sessions = new ProfileSessions(this.ctx.storage);
  private readonly progress = new ProfileProgress(this.ctx.storage);
  private readonly personal = new ProfilePersonal(this.ctx.storage);
  private readonly binding = (this.env as Env & { PROFILES: DurableObjectNamespace }).PROFILES;
  private readonly erasure = new ProfileErasure(
    this.ctx.storage,
    this.sessions,
    Date.now,
    (id) => eraseProfileCommunity(this.binding, id),
    (id) => {
      const rooms = (this.env as Env & { MACHINES: DurableObjectNamespace }).MACHINES;
      return eraseRegisteredProfileRooms(this.ctx.storage, id, roomErasureTarget(rooms));
    },
  );
  private readonly queue = new RoomQueue();
  private readonly custom = new CustomOwnerHttp(this.ctx.storage);
  private readonly community = new CommunityHttp(this.ctx.storage, communityProfileGuard(this.binding));
  private readonly creation = new ProfileCreationHttp(this.ctx.storage);

  private isReservedObject(name: string) {
    const binding = (this.env as Env & { PROFILES: DurableObjectNamespace }).PROFILES;
    return this.ctx.id.toString() === binding.idFromName(name).toString();
  }

  alarm() {
    if (this.isReservedObject(COMMUNITY_OBJECT_NAME)) return this.community.alarm();
    if (this.isReservedObject(CREATION_OBJECT_NAME)) return this.creation.alarm();
    return this.erasure.cleanup();
  }

  fetch(request: Request) {
    const url = new URL(request.url);
    const env = this.env as Env & CommunityEnv & { PROFILES: DurableObjectNamespace };
    if (this.isReservedObject(COMMUNITY_OBJECT_NAME)) return this.community.respond(request, env);
    if (this.isReservedObject(CREATION_OBJECT_NAME))
      return this.creation.respond(request, env.PROFILE_API_ENABLED === '1');
    if (url.origin === COMMUNITY_ORIGIN || url.origin === CREATION_ORIGIN) return ownerError(404, 'Not found');
    if (url.origin === PROFILE_INTERNAL_ORIGIN) {
      if (request.url === PROFILE_COMMUNITY_STATUS) return communityProfileStatus(request, this.ctx.storage);
      if (url.pathname === CUSTOM_SHARE_INTERNAL_PATH)
        return customOwnerEnabled(env) ? this.custom.shared(request, this.queue) : ownerError(404, 'Not found');
      return this.queue.run(() => internalProfileResponse(request, this.ctx.storage, this.sessions, this.progress));
    }
    const path = url.pathname;
    const [profileId, action, extra] = path.slice(PROFILE_PATH.length + 1).split('/');
    if (!path.startsWith(PROFILE_PATH + '/') || !validProfileId(profileId) || !action || extra !== undefined)
      return new Response('Not found', { status: 404 });
    if (action === 'delete') {
      if (!profileErasureEnabled(env)) return ownerError(404, 'Not found');
      return profileErasureResponse(request, profileId, this.erasure, this.queue);
    }
    if (isCustomOwnerAction(action)) {
      if (!customOwnerEnabled(env)) return ownerError(404, 'Not found');
      return this.custom.respond(request, profileId, action, this.sessions, this.queue);
    }
    return this.queue.run(() =>
      profileResponse(
        request,
        profileId,
        action,
        this.sessions,
        this.progress,
        profileErasureEnabled(env),
        this.personal,
      ),
    );
  }
}
