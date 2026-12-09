import { completeMission, emptyCampaign, isCampaignMission } from '../src/shared/machine-campaign-ledger.ts';
import { decodeVerifiedCredits, type VerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { boundedVerifiedGrant } from './machine-credit-grant.ts';

export const CAMPAIGN_KEY = 'room-campaign-v1';

export class RoomCampaign {
  private ledger: VerifiedCredits = emptyCampaign();

  get count() {
    return this.ledger.completed.length;
  }

  async load(storage: RoomStorage, record: RoomRecord) {
    const value = (await storage.get([CAMPAIGN_KEY])).get(CAMPAIGN_KEY);
    const original = decodeVerifiedCredits(value);
    // A legacy saved victory is evidence of a room completion only.
    // Never infer a modern solver identity without a new validated result.
    const next = record.won ? completeMission(original, record.level) : original;
    if (next !== original) await storage.put({ [CAMPAIGN_KEY]: next });
    this.ledger = next;
  }

  async next(level: number): Promise<VerifiedCredits | undefined> {
    if (!isCampaignMission(level)) return;
    const next = boundedVerifiedGrant(this.ledger, level, await currentMissionProgressIdentity(level));
    // An identical victory must not rewrite a potentially large shared ledger.
    return next === this.ledger ? undefined : next;
  }

  accept(ledger: VerifiedCredits) {
    this.ledger = ledger;
  }
}
