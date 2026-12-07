import { RoomQueue } from './machine-room-queue.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { validToken } from './machine-member-capability.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import {
  activeCreations,
  CREATION_LEDGER,
  CREATION_WINDOW,
  reserveCreation,
} from './machine-profile-creation-ledger.ts';

export const CREATION_OBJECT_NAME = 'kinetic-profile-creation-v1';
export const CREATION_ORIGIN = 'https://kinetic-profile-creation.internal';
export const CREATION_PATH = CREATION_ORIGIN + '/reserve';
type Storage = RoomStorage & {
  delete(keys: string[]): Promise<number>;
  getAlarm(): Promise<number | null>;
  setAlarm(when: number): Promise<void>;
};

export class ProfileCreationHttp {
  private readonly queue = new RoomQueue();
  private active = 0;

  constructor(
    private readonly storage: Storage,
    private readonly now = Date.now,
  ) {}

  private async schedule(deadline: number) {
    const alarm = await this.storage.getAlarm();
    if (alarm === null || alarm > deadline) await this.storage.setAlarm(deadline);
  }

  private reserve(source: string) {
    return this.queue.run(async () => {
      const value = (await this.storage.get([CREATION_LEDGER])).get(CREATION_LEDGER);
      const next = reserveCreation(value, source, this.now());
      if (!next) return false;
      // Schedule first; a failed write leaves only a harmless extra alarm.
      await this.schedule(next[0].at + CREATION_WINDOW);
      await this.storage.put({ [CREATION_LEDGER]: next });
      return true;
    });
  }

  alarm() {
    return this.queue.run(async () => {
      const value = (await this.storage.get([CREATION_LEDGER])).get(CREATION_LEDGER);
      if (value === undefined) return;
      const remaining = activeCreations(value, this.now());
      if (remaining.length) {
        await this.schedule(remaining[0].at + CREATION_WINDOW);
        await this.storage.put({ [CREATION_LEDGER]: remaining });
      } else {
        await this.storage.delete([CREATION_LEDGER]);
      }
    });
  }

  async respond(request: Request, enabled: boolean) {
    if (!enabled || request.url !== CREATION_PATH || request.method !== 'POST')
      return new Response(null, { status: 404 });
    if (this.active >= 8) return new Response(null, { status: 429 });
    this.active++;
    try {
      const body = await readCustomOwnerBody(request, 256);
      if (Object.keys(body).length !== 1 || !validToken(body.source)) return new Response(null, { status: 400 });
      return new Response(null, { status: (await this.reserve(body.source)) ? 204 : 429 });
    } catch {
      return new Response(null, { status: 503 });
    } finally {
      this.active--;
    }
  }
}
