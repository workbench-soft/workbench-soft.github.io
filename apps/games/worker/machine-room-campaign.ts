import { completeMission, decodeCampaign, emptyCampaign } from '../src/shared/machine-campaign-ledger.ts';
import type { CampaignLedger } from '../src/shared/machine-campaign-ledger.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const CAMPAIGN_KEY = 'room-campaign-v1';

export class RoomCampaign {
  private ledger = emptyCampaign();

  get count() {
    return this.ledger.completed.length;
  }

  async load(storage: RoomStorage, record: RoomRecord) {
    const value = (await storage.get([CAMPAIGN_KEY])).get(CAMPAIGN_KEY);
    const original = decodeCampaign(value);
    // A legacy saved victory is evidence of a room completion only.
    const next = record.won ? completeMission(original, record.level) : original;
    if (next !== original) await storage.put({ [CAMPAIGN_KEY]: next });
    this.ledger = next;
  }

  async next(level: number): Promise<CampaignLedger> {
    if (this.ledger.completed.includes(level)) return this.ledger;
    return completeMission(this.ledger, level, await currentMissionProgressIdentity(level));
  }

  accept(ledger: CampaignLedger) {
    this.ledger = ledger;
  }
}
