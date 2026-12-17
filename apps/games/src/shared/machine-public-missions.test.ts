import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { AUTHORED_LEVELS, authoredLevelAt } from './machine-authored-public.ts';
import { getLevel } from './machine-levels.ts';
import { remixLevel, REMIX_START } from './machine-remix.ts';
import { powerRemix, POWER_START } from './machine-power-remix.ts';
import { MAX_LEVEL } from './machine-campaign.ts';
import { missionRevision } from './machine-mission-contract.ts';
import { CURATED_SOURCES } from './machine-curated-source.ts';
import { CURATED_CAMPAIGN } from './machine-curated-campaign.ts';
import type { Level } from './machine-level-types.ts';

// JSON serialization intentionally removes undefined optional properties.
const publicData = (value: unknown) => JSON.parse(JSON.stringify(value));
const publicRules = (level: Level) => publicData({ ...level, hint: undefined });

describe('W05 public mission data', () => {
  it('publishes every stable ID with the exact starting scene and physical rules', async () => {
    expect(AUTHORED_LEVELS.map(publicRules)).toEqual(AUTHORED.map(({ level }) => publicRules(level)));
    // 810 Web Crypto digests: awaited one by one they took over 5 s on Windows.
    const revisions = await Promise.all(
      AUTHORED.map(async (puzzle, index) => {
        const level = authoredLevelAt(authoredId(index));
        return [level && (await missionRevision({ level, solution: [] })), await missionRevision(puzzle)];
      }),
    );
    for (const [index] of AUTHORED.entries()) {
      const id = authoredId(index);
      const level = authoredLevelAt(id)!;
      expect(getLevel(id)).toBe(level);
      expect(revisions[index][0]).toBe(revisions[index][1]);
      expect(level).not.toHaveProperty('solution');
      expect(level).not.toHaveProperty('solutionWires');
      expect(level).not.toHaveProperty('solutionEvents');
      expect(level.parts.every((part) => part.id.startsWith('challenge-'))).toBe(true);
    }
  });

  it('publishes conceptual hints while withholding final construction instructions and duplicated legacy hints', () => {
    const concepts = new Map(CURATED_SOURCES.map((puzzle) => [puzzle.level, puzzle.metadata.hints[0]]));
    const finalHints = CURATED_SOURCES.filter(({ metadata }) => metadata.hints[2] !== metadata.hints[0]).map(
      ({ metadata }) => metadata.hints[2],
    );
    const entries = [...AUTHORED.entries()];
    for (const [index, { level }] of entries.filter(([, puzzle]) => concepts.has(puzzle.level)))
      expect(AUTHORED_LEVELS[index].hint).toBe(concepts.get(level));
    const exactRoutes = entries.filter(([, { level }]) => level.title.endsWith(' — exact route'));
    for (const [index, { level }] of exactRoutes) {
      const source = AUTHORED_LEVELS.find((candidate) => candidate.title + ' — exact route' === level.title);
      expect(source).toBeDefined();
      expect(AUTHORED_LEVELS[index].hint).toBe(source!.hint);
    }
    const unchanged = entries.filter(
      ([, { level }]) =>
        !level.title.endsWith(' — exact route') &&
        !concepts.has(level) &&
        !finalHints.some((hint) => level.hint?.includes(hint)),
    );
    for (const [index, { level }] of unchanged) expect(AUTHORED_LEVELS[index].hint).toBe(level.hint);
    const published = JSON.stringify([AUTHORED_LEVELS, CURATED_CAMPAIGN]);
    for (const hint of finalHints) expect(published).not.toContain(JSON.stringify(hint).slice(1, -1));
  });

  it('appends mechanical variants without reassigning published mission IDs', () => {
    expect(authoredLevelAt(-195)?.title).toBe('Gentle clutch engagement');
    expect(authoredLevelAt(-196)?.title).toBe('Clutch against resistance');
    expect(authoredLevelAt(-197)?.title).toBe('Double permission — exact route');
    expect(authoredLevelAt(-205)?.title).toBe('Engage the clutch — exact route');
  });

  it('preserves all legacy generated mappings without supplying authored recipes to the browser', () => {
    const offsets = [...Array.from({ length: 100 }, (_, i) => i), 100, 879301, MAX_LEVEL - REMIX_START];
    for (const offset of offsets) {
      const remix = REMIX_START + offset;
      const power = POWER_START - offset;
      expect(publicRules(getLevel(remix)!)).toEqual(publicRules(remixLevel(remix).level));
      expect(publicRules(getLevel(power)!)).toEqual(publicRules(powerRemix(power).level));
    }
  });
});
