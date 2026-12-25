import { describe, expect, it } from 'vitest';
import { LANGS } from '../langs.ts';
import { authoredLevelAt } from '../machine-authored-public.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import { WALLED3D_FINAL } from './builder.ts';
import { WALLED3D_BLAST_MISSIONS, WALLED3D_LATE_MISSIONS, WALLED3D_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';
import { refusedOffsets } from './tolerance.ts';
import { WALLED3D_TEXT } from './text.ts';

const cases = WALLED3D_MISSIONS.map((mission) => [mission.level.title, mission] as const);

function variants(mission: CuratedMission) {
  const placed = mission.solution;
  const goal = mission.level.goals[0];
  const without = placed.map((part) => placed.filter((item) => item !== part));
  const onCup = placed
    .filter((part) => part.kind === 'ramp')
    .map((part) => placed.map((item) => (item === part ? { ...part, x: goal.x, y: goal.y - 30, z: goal.z } : item)));
  return { without, onCup };
}

describe('W17 CH05 spatial missions of chapter 11', () => {
  it('retains the eight published spatial chapter 11 IDs as later missions append', () => {
    const ids = WALLED3D_MISSIONS.map(idOf);
    // These exact IDs were already published before the later legacy route revisions.
    expect(ids).toEqual([-399, -400, -401, -402, -403, -404, -405, -406]);
    expect(ids.map((id) => authoredLevelAt(id)?.title)).toEqual(WALLED3D_MISSIONS.map(({ level }) => level.title));
    for (const { metadata, level } of WALLED3D_MISSIONS) {
      expect([metadata.chapter, level.space]).toEqual([11, 'spatial']);
    }
  });

  it('ships every title and hint in all nine languages', () => {
    const missions = [...WALLED3D_MISSIONS, ...WALLED3D_LATE_MISSIONS, ...WALLED3D_BLAST_MISSIONS];
    expect(WALLED3D_TEXT.map((text) => text.en[0])).toEqual(missions.map(({ level }) => level.title));
    for (const text of WALLED3D_TEXT) {
      for (const lang of LANGS) expect(text[lang].every((line) => line.length > 0)).toBe(true);
    }
  });

  describe.each(cases)('%s', (_title, mission) => {
    const { without, onCup } = variants(mission);

    it('wins with the reference and loses with an empty board', async () => {
      expect(await outcome(mission, mission.solution)).toBe('won');
      expect(await outcome(mission, [])).not.toBe('won');
    });

    it('loses with any part missing or a ramp dropped over the cup', async () => {
      for (const solution of [...without, ...onCup]) expect(await outcome(mission, solution)).not.toBe('won');
    });

    it('still wins with each part 8 units or 5 degrees off', async () => {
      expect(await refusedOffsets(mission)).toEqual([]);
    });

    it('gives a hint ladder that ends in the construction hint in every language', () => {
      const finals = WALLED3D_FINAL.get(mission.level)!;
      expect(finals).toHaveLength(LANGS.length);
      expect(mission.metadata.hints[2]).toBe(finals[0]);
      const ramps = mission.solution.filter((part) => part.kind === 'ramp');
      expect(finals[0].match(/Set a ramp/g) ?? []).toHaveLength(ramps.length);
    });
  });
});
