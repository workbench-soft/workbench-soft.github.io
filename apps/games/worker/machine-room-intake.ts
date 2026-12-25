import { MEMBERS_KEY } from './machine-room-members.ts';
import { ROOM_KEY, type RoomStorage } from './machine-room-storage.ts';
import { ROOM_FAILURE_HEADER } from './machine-room-unavailable.ts';

type IntakeEnv = { KINETIC_NEW_ROOMS?: string };
// The oldest rooms hold their design without a room record.
const KNOWN = [ROOM_KEY, MEMBERS_KEY, 'design'];

/**
 * A switch for the operator: with KINETIC_NEW_ROOMS set to off no new Kinetic room opens, public,
 * private or forked. A room that already holds a design or a member stays open to its people.
 */
export class RoomIntake {
  private closed = false;

  /** Runs before the room loads, because the first load of a new room saves it. */
  async start(env: unknown, storage: RoomStorage, load: () => Promise<void>) {
    this.closed = (env as IntakeEnv).KINETIC_NEW_ROOMS === 'off' && !(await storage.get(KNOWN)).size;
    if (!this.closed) await load();
  }

  /** The same answer as a spent daily budget, so the editor offers a workshop on the device. */
  answer(): Response | undefined {
    if (!this.closed) return;
    return new Response('new-rooms-paused', {
      status: 503,
      headers: { 'cache-control': 'no-store', [ROOM_FAILURE_HEADER]: 'quota' },
    });
  }
}
