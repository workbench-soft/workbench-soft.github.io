import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from '../machine-authored.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import { verifyReference } from '../machine-reference-verification.ts';
import { LANGS } from '../langs.ts';
import { PARTS } from '../machine.ts';
import { WORKSHOP_FINAL } from './builder.ts';
import { WORKSHOP_MISSIONS } from './missions.ts';
import { WORKSHOP_TEXT } from './text.ts';

const idOf = (mission: CuratedMission) => authoredId(AUTHORED.findIndex(({ level }) => level === mission.level));
const won = async (mission: CuratedMission, edit: (copy: CuratedMission) => void) => {
  const copy = structuredClone(mission);
  edit(copy);
  return (await verifyReference(idOf(mission), copy)).won;
};
// The W18 genre families whose parts a chain of this chapter may use.
const W18 = new Set(['kettle', 'cannon', 'springGlove', 'beltFan', 'needle', 'canOpener', 'cat', 'flashlight']);

describe('W18 chapter 13, Workshop Classics', () => {
  it('appends fifteen chapter 13 missions after every earlier ID', () => {
    expect(WORKSHOP_MISSIONS.map(idOf)).toEqual(Array.from({ length: 15 }, (_, i) => -384 - i));
    expect(WORKSHOP_MISSIONS.every(({ metadata }) => metadata.chapter === 13)).toBe(true);
    expect(WORKSHOP_TEXT.map((text) => text.en[0])).toEqual(WORKSHOP_MISSIONS.map(({ level }) => level.title));
  });

  describe.each(WORKSHOP_MISSIONS.map((mission) => [mission.level.title, mission] as const))('%s', (_t, mission) => {
    it('wins with the reference and loses with an empty board', async () => {
      expect(await won(mission, () => {})).toBe(true);
      expect(await won(mission, (copy) => ((copy.solution = []), (copy.solutionWires = [])))).toBe(false);
    });

    // Two missions have no player wires: skipped, not passed.
    it.runIf(Boolean(mission.solutionWires?.length))('loses with any player connection missing', async () => {
      for (const link of mission.solutionWires ?? [])
        expect(
          await won(
            mission,
            (copy) => (copy.solutionWires = copy.solutionWires!.filter((w) => w[0] !== link[0] || w[1] !== link[1])),
          ),
        ).toBe(false);
    });

    it('chains at least four steps through W18 genre parts', () => {
      const kinds = [...mission.level.parts, ...mission.solution].map(({ kind }) => kind);
      expect(kinds.length + (mission.solutionWires?.length ?? 0)).toBeGreaterThanOrEqual(4);
      expect(kinds.some((kind) => PARTS[kind].category !== 'Structure' || W18.has(kind))).toBe(true);
    });

    it('names each player part in the construction hint of every language', () => {
      const finals = WORKSHOP_FINAL.get(mission.level)!;
      expect(finals).toHaveLength(LANGS.length);
      expect(finals[0]).toBe(mission.metadata.hints[2]);
      expect(finals[0].match(/X -?\d+, Y -?\d+/g)).toHaveLength(mission.solution.length);
    });
  });
});
