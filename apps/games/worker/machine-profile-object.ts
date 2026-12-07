import { DurableObject } from 'cloudflare:workers';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { PROFILE_PATH, validProfileId } from './machine-profile-credential.ts';
import { profileResponse } from './machine-profile-http.ts';
import { RoomQueue } from './machine-room-queue.ts';

export class MachineProfile extends DurableObject<Env> {
  private readonly sessions = new ProfileSessions(this.ctx.storage);
  private readonly progress = new ProfileProgress(this.ctx.storage);
  private readonly queue = new RoomQueue();

  fetch(request: Request) {
    const path = new URL(request.url).pathname;
    const [profileId, action, extra] = path.slice(PROFILE_PATH.length + 1).split('/');
    if (!path.startsWith(PROFILE_PATH + '/') || !validProfileId(profileId) || !action || extra !== undefined)
      return new Response('Not found', { status: 404 });
    return this.queue.run(() => profileResponse(request, profileId, action, this.sessions, this.progress));
  }
}
