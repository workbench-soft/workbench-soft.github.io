import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RoomCampaign } from './machine-room-campaign.ts';
import { emptyParticipation, joined, nextParticipation, readParticipation, PARTICIPATION_KEY } from './machine-participation.ts';
import { creditWrites } from './machine-personal-credit.ts';

export class RoomProgress extends RoomCampaign {
  private participation = emptyParticipation({ level: -1, rev: 0 });

  override async load(storage: RoomStorage, record: RoomRecord) {
    await super.load(storage, record);
    const saved = (await storage.get([PARTICIPATION_KEY])).get(PARTICIPATION_KEY);
    this.participation = readParticipation(saved, record);
  }

  async prepare(storage: RoomStorage, before: RoomRecord, next: RoomRecord, actor?: string) {
    const participation = nextParticipation(this.participation, before, next, actor);
    const campaign = next.won ? this.next(next.level) : undefined;
    const credits = next.won ? await creditWrites(storage, next.level, participation.actors) : {};
    return {
      participation,
      campaign,
      writes: { [PARTICIPATION_KEY]: participation, ...credits },
    };
  }

  committed(plan: Awaited<ReturnType<RoomProgress['prepare']>>) {
    this.participation = plan.participation;
    if (plan.campaign) this.accept(plan.campaign);
  }

  async join(storage: RoomStorage, actor?: string) {
    const next = joined(this.participation, actor);
    if (next === this.participation) return;
    await storage.put({ [PARTICIPATION_KEY]: next });
    this.participation = next;
  }
}
