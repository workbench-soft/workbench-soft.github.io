import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { AUTHORED_LEVELS, authoredId } from '../shared/machine-authored-public.ts';
import { FIRST_CAMPAIGN, getLevel } from '../shared/machine-levels.ts';
import { POWER_START } from '../shared/machine-power-remix-builder.ts';
import { REMIX_START } from '../shared/machine-remix-builder.ts';
import { v2LevelId } from '../shared/machine-v2-id.ts';
import { V3_COUNT, v3LevelId } from '../shared/machine-v3-id.ts';
import { CURATED_CAMPAIGN, curatedMission } from '../shared/machine-curated-campaign.ts';
import { missionTextIssues } from './i18n/missions/check.ts';
import { clientMissionText, finalHintText } from './i18n/missions/source.ts';
import en from './i18n/missions/en.json' with { type: 'json' };
import { levelText } from './mission-level-text.ts';
import { campaignMissionText } from './mission-campaign-text.ts';
import { setMissionTable } from './mission-text.ts';

const dir = join(import.meta.dirname, 'i18n/missions');
const range = (start: number, count: number, step = 1) => Array.from({ length: count }, (_, i) => start + i * step);
const samples = [
  ...range(0, FIRST_CAMPAIGN),
  ...AUTHORED_LEVELS.map((_, i) => authoredId(i)),
  ...range(FIRST_CAMPAIGN, 100),
  ...range(REMIX_START, 100),
  ...range(POWER_START, 100, -1),
  ...range(1, 36).map(v2LevelId),
  ...range(1, V3_COUNT).map(v3LevelId),
];

afterEach(() => setMissionTable('en', {}));

describe('mission text catalogues', () => {
  it('match the mission sources and cover every finished language', () => {
    // A new or changed mission fails here until `node scripts/kinetic-mission-text.ts --write` runs and each finished language translates it.
    expect(missionTextIssues({ dir, source: clientMissionText })).toEqual([]);
    expect(missionTextIssues({ dir: join(dir, 'final'), source: finalHintText })).toEqual([]);
  });

  it('rebuilds the English source text of every mission kind', () => {
    for (const index of samples) {
      const level = getLevel(index)!;
      const { description, hint, difficulty } = level;
      const mission = curatedMission(index);
      const title = mission?.replaces === undefined ? level.title : mission.title;
      expect({ index, ...levelText(index, level) }).toEqual({ index, title, description, hint, difficulty });
    }
  });

  it('reads every visible field from the loaded language', () => {
    const marked = Object.fromEntries(Object.entries(en).map(([key, text]) => [key, '‹' + text + '›']));
    setMissionTable('ru', marked);
    for (const index of samples) {
      const level = getLevel(index)!;
      const text = levelText(index, level);
      expect({ index, marked: text.title.includes('‹') }).toEqual({ index, marked: true });
      // Every sentence of a brief comes from a catalogue key, so none stays bare.
      expect({ index, bare: text.description.replace(/‹[^›]*›/g, '').trim() }).toEqual({ index, bare: '' });
    }
    for (const mission of CURATED_CAMPAIGN) {
      const text = campaignMissionText(mission);
      expect([text.title, text.twist, ...text.hints].every((line) => line.startsWith('‹'))).toBe(true);
    }
  });
});
