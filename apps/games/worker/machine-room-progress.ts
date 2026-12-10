import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RoomCampaign } from './machine-room-campaign.ts';
import * as participation from './machine-participation.ts';
import { saveCheckpoint } from './machine-checkpoint-storage.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import { creditWrites } from './machine-personal-credit.ts';
import { profileCreditWrites } from './machine-profile-delivery-record.ts';
import { RoomRounds } from './machine-room-rounds.ts';

export class RoomProgress extends RoomCampaign {
  // PRG01 round metadata: mode, round, versioned level, attempts and result.
  readonly rounds = new RoomRounds();
  private participation = participation.emptyParticipation({ level: -1, rev: 0 });

  override async load(storage: RoomStorage, record: RoomRecord) {
    await super.load(storage, record);
    const saved = (await storage.get([participation.PARTICIPATION_KEY])).get(participation.PARTICIPATION_KEY);
    this.participation = participation.readParticipation(saved, record);
  }

  async prepare(storage: RoomStorage, before: RoomRecord, next: RoomRecord, actor?: string, replaceMission = false) {
    const roster = participation.nextParticipation(this.participation, before, next, actor, replaceMission);
    const campaign = next.won ? await this.next(next.level) : undefined;
    const credits = next.won ? await creditWrites(storage, next.level, roster.actors) : {};
    const deliveries = await profileCreditWrites(storage, credits);
    return {
      participation: roster,
      campaign,
      writes: { [participation.PARTICIPATION_KEY]: roster, ...credits, ...deliveries },
    };
  }

  committed(plan: Awaited<ReturnType<RoomProgress['prepare']>>) {
    this.participation = plan.participation;
    if (plan.campaign) this.accept(plan.campaign);
  }

  async checkpoint(storage: RoomStorage, record: RoomRecord, sim: MachineSimulation, actor?: string) {
    const next = participation.joined(this.participation, actor);
    const extra = next === this.participation ? {} : { [participation.PARTICIPATION_KEY]: next };
    if (await saveCheckpoint(storage, record, sim, extra)) this.participation = next;
  }
}
