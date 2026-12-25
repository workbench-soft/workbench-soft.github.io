import { describe, expect, it } from 'vitest';
import { authoredAt } from './machine-authored.ts';
import { seriesNextMission, seriesProgress, campaignSeriesFor } from './machine-campaign-series.ts';
import { campaignId, campaignIds, CURATED_CAMPAIGN, curatedMission } from './machine-curated-campaign.ts';
import type { Goal } from './machine-level-types.ts';
import { verifyReference } from './machine-reference-verification.ts';

const revised = CURATED_CAMPAIGN.filter((mission) => mission.replaces !== undefined);
const kindOnly = (goal: Goal) => goal.via !== undefined && !goal.viaIds && !goal.evidence;

describe('C04 campaign goals name their parts by ID', () => {
  it('lists no goal that accepts a route by part kind, except two counted ramps', () => {
    const open = CURATED_CAMPAIGN.filter(({ id }) => authoredAt(id)!.level.goals.some(kindOnly));
    // Its delivery check counts two different ramps by part ID (machine-delivery-checks.ts).
    expect(open.map(({ id }) => id)).toEqual([-165]);
    expect(authoredAt(-165)!.level.goals[0].via).toEqual(['ramp', 'ramp']);
    expect(revised).toHaveLength(34);
  });

  it('changes only the route identity of a replaced mission and leaves that mission playable', () => {
    for (const { id, replaces } of revised) {
      const before = authoredAt(replaces!)!;
      const { title: _title, evidenceRoles: _roles, ...now } = structuredClone(authoredAt(id)!.level);
      now.goals.forEach((goal) => delete goal.viaIds);
      const { title: _old, ...rules } = before.level;
      expect(now).toEqual(rules);
      expect(authoredAt(id)!.solution).toEqual(before.solution);
    }
  });

  it('counts an old completion, and goes on from an old mission', () => {
    for (const { id, replaces } of revised) {
      expect([campaignId(replaces!), campaignId(id), curatedMission(replaces!)?.id]).toEqual([id, id, id]);
      const series = campaignSeriesFor(replaces!)!;
      expect(seriesProgress(series, campaignIds([replaces!, id])).done).toBe(1);
      expect(seriesNextMission(replaces!)).toBe(seriesNextMission(id));
    }
    expect([...campaignIds([3, -165])]).toEqual([3, -165]);
  });

  it('accepts one trampoline anywhere below each twin, and refuses both below one', async () => {
    const twins = authoredAt(campaignId(-5))!;
    const [left, right] = twins.solution;
    const run = (parts: typeof twins.solution) =>
      verifyReference(campaignId(-5), { ...structuredClone(twins), solution: parts }).then(
        ({ won }) => won,
        () => false,
      );
    expect(await run([right, left])).toBe(true);
    for (const y of [320, 380, 420]) expect(await run([{ ...left, y }, right])).toBe(await oldRun(y));
    expect(await run([left, { ...right, x: left.x + 60 }])).toBe(false);
  });
});

async function oldRun(y: number) {
  const twins = authoredAt(-5)!;
  const [left, right] = twins.solution;
  const design = { ...structuredClone(twins), solution: [{ ...left, y }, right] };
  return verifyReference(-5, design).then(
    ({ won }) => won,
    () => false,
  );
}
