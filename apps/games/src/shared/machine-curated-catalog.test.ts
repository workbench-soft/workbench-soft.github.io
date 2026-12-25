import { describe, expect, it } from 'vitest';
import baseline from './machine-curated-legacy-identities.json' with { type: 'json' };
import { authoredAt } from './machine-authored.ts';
import { authoredLevelAt } from './machine-authored-public.ts';
import { CURATED_CAMPAIGN, CAMPAIGN_CHAPTERS } from './machine-curated-campaign.ts';
import { publishedCampaign } from './machine-curated-source.ts';
import { missionRevision } from './machine-mission-contract.ts';

describe('W05 curated campaign acceptance', () => {
  it('publishes at least 100 distinct concepts across every chapter with complete player guidance', async () => {
    expect(CURATED_CAMPAIGN.length).toBeGreaterThanOrEqual(100);
    expect(await publishedCampaign()).toEqual(CURATED_CAMPAIGN);
    expect(new Set(CURATED_CAMPAIGN.map((mission) => mission.id)).size).toBe(CURATED_CAMPAIGN.length);
    expect(new Set(CURATED_CAMPAIGN.map((mission) => mission.fingerprint)).size).toBe(CURATED_CAMPAIGN.length);
    for (const chapter of CAMPAIGN_CHAPTERS) {
      expect(CURATED_CAMPAIGN.filter((mission) => mission.chapter === chapter.id).length).toBeGreaterThan(0);
    }
    for (const mission of CURATED_CAMPAIGN) {
      const level = authoredLevelAt(mission.id)!;
      expect(level.title).toBe(mission.title + (mission.replaces === undefined ? '' : ' — exact route'));
      expect(level.goals.length).toBeGreaterThan(0);
      expect(mission.version).toBe(1);
      expect(mission.estimateMinutes).toBeGreaterThan(0);
      expect(mission.concepts.length).toBeGreaterThan(0);
      expect(mission.twist.trim().length).toBeGreaterThan(20);
      expect(mission.hints).toHaveLength(2);
      expect(mission.hints.every((hint) => hint.trim().length > 15)).toBe(true);
      expect(mission.hints.slice(0, 2).some((hint) => /\(\s*-?\d+,\s*-?\d+\s*\)|\b[xy]\s*=/i.test(hint))).toBe(false);
      expect(mission.alternatives.length).toBeGreaterThan(0);
      expect(mission.forbidden.length).toBeGreaterThan(0);
      expect(mission.perturbation.position).toBeGreaterThanOrEqual(4);
      expect(mission.perturbation.angle).toBeGreaterThanOrEqual(0.03);
    }
  });

  it('preserves every previously published numeric ID, title and physical mission revision', async () => {
    for (const original of baseline.missions) {
      const mission = authoredAt(original.id)!;
      expect(mission.level.title).toBe(original.title);
      expect(await missionRevision(mission)).toBe(original.revision);
    }
  });
});
