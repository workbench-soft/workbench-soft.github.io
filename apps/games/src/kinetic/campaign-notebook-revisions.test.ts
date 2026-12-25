import { describe, expect, it } from 'vitest';
import { campaignId } from '../shared/machine-curated-campaign.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { newCampaignRecord, type CampaignRecord } from './campaign-notebook-record.ts';
import { campaignRecords } from './campaign-notebook-revisions.ts';
import { readSkips, skipMission, unskipMission } from './campaign-skips.ts';

const listed = campaignId(-3);
const record = async (level: number, extra: Partial<CampaignRecord>) => ({
  ...newCampaignRecord((await currentMissionProgressIdentity(level))!),
  ...extra,
});

describe('campaign notebook across mission revisions', () => {
  it('adds the record of a replaced mission to its current revision', async () => {
    const before = await record(-3, { attempts: 4, hintsUsed: 1, completed: true, bestParts: 1 });
    expect(campaignRecords([before])).toMatchObject([{ level: listed, attempts: 4, bestParts: 1 }]);
    const after = await record(listed, { attempts: 2, hintsUsed: 3 });
    const merged = { attempts: 6, hintsUsed: 3, completed: true, bestParts: 1 };
    expect(campaignRecords([after, before])).toMatchObject([{ level: listed, ...merged }]);
    expect(campaignRecords([after, before], -3)).toMatchObject([{ level: -3, ...merged }]);
    expect(before.level).toBe(-3);
  });

  it('leaves out generated missions unless one is asked for', async () => {
    const generated = await record(3, { attempts: 1 });
    expect(campaignRecords([generated])).toEqual([]);
    expect(campaignRecords([generated], 3)).toMatchObject([{ level: 3, attempts: 1 }]);
  });

  it('reads and clears a skip saved under the earlier ID', () => {
    const values = new Map([['kinetic-campaign-skips-v1', JSON.stringify([-3, listed])]]);
    const store = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    } as Storage;
    expect(readSkips(store)).toEqual([listed]);
    unskipMission(-3, store);
    expect(readSkips(store)).toEqual([]);
    expect(skipMission(-3, store)).toBe(true);
    expect(readSkips(store)).toEqual([listed]);
  });
});
