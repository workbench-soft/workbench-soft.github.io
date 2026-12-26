import { AUTHORED_LEVELS } from '../shared/machine-authored-public.ts';
import { CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
import type { Level } from '../shared/machine-level-types.ts';
import type { CampaignMission } from '../shared/machine-curated-types.ts';
import { setSeededLevels } from '../shared/machine-seeded-deferred.ts';
import { setWalledCopy } from './walled-text-holder.ts';

// LOAD4: the browser build ships these lists empty (scripts/kinetic-mission-data.ts).
export const MISSION_DATA_EVENT = 'kinetic-mission-data';
type Lists = readonly [Level[], CampaignMission[]];

const download = async (): Promise<Lists> => {
  const [authored, curated] = await Promise.all([
    import('../shared/machine-authored-public.json', { with: { type: 'json' } }).then((m) => m.default as Level[]),
    import('../shared/machine-curated-campaign.json', { with: { type: 'json' } }).then(
      (m) => m.default as CampaignMission[],
    ),
    import('../shared/machine-seeded-level.ts').then((m) => setSeededLevels(m.seededLevel)),
    import('./walled-copy.ts').then((m) => setWalledCopy(m.walledCopy)),
  ]);
  return [authored, curated];
};

/** Fills the lists in place once, so every module that holds them sees the data. */
export function missionDataLoader(targets: Lists, load: () => Promise<Lists>) {
  let loading: Promise<void> | undefined;
  const ready = () => targets.every((list) => list.length > 0);
  const fill = (lists: Lists) => {
    lists.forEach((list, index) => {
      const target = targets[index] as unknown[];
      if (!target.length) target.push(...list);
    });
    if (typeof dispatchEvent === 'function') dispatchEvent(new Event(MISSION_DATA_EVENT));
  };
  return {
    ready,
    /** A failed load can be tried again. */
    load(): Promise<void> {
      if (ready()) return Promise.resolve();
      loading ??= load().then(fill, (error: unknown) => {
        loading = undefined;
        throw error;
      });
      return loading;
    },
  };
}

const loader = missionDataLoader([AUTHORED_LEVELS, CURATED_CAMPAIGN], download);
export const missionDataReady = loader.ready;
export const loadMissionData = loader.load;

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Waits for the mission data, trying again every 3 seconds and telling the person after each failure. */
export async function untilMissionData(failed: () => void, load = loadMissionData, wait = pause) {
  for (;;) {
    try {
      return await load();
    } catch (error) {
      console.error('kinetic-mission-data-unavailable', error);
      failed();
      await wait(3000);
    }
  }
}
