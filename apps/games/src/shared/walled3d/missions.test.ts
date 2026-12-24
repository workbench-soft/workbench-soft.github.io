import { describe, expect, it } from 'vitest';
import { LANGS } from '../langs.ts';
import { authoredLevelAt } from '../machine-authored-public.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import { WALLED3D_FINAL } from './builder.ts';
import { WALLED3D_LATE_MISSIONS, WALLED3D_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';
import { WALLED3D_TEXT } from './text.ts';

const cases = WALLED3D_MISSIONS.map((mission) => [mission.level.title, mission] as const);

function variants(mission: CuratedMission) {
  const placed = mission.solution;
  const goal = mission.level.goals[0];
  const without = placed.map((part) => placed.filter((item) => item !== part));
  const onCup = placed
    .filter((part) => part.kind === 'ramp')
    .map((part) => placed.map((item) => (item === part ? { ...part, x: goal.x, y: goal.y - 30, z: goal.z } : item)));
  const nudged = placed.flatMap((part) =>
    (['x', 'y', 'z'] as const).flatMap((key) =>
      [4, -4].map((delta) =>
        placed.map((item) => (item === part ? { ...part, [key]: (part[key] ?? 0) + delta } : item)),
      ),
    ),
  );
  return { without, onCup, nudged };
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
    const missions = [...WALLED3D_MISSIONS, ...WALLED3D_LATE_MISSIONS];
    expect(WALLED3D_TEXT.map((text) => text.en[0])).toEqual(missions.map(({ level }) => level.title));
    for (const text of WALLED3D_TEXT) {
      for (const lang of LANGS) expect(text[lang].every((line) => line.length > 0)).toBe(true);
    }
  });

  describe.each(cases)('%s', (_title, mission) => {
    const { without, onCup, nudged } = variants(mission);

    it('wins with the reference and loses with an empty board', async () => {
      expect(await outcome(mission, mission.solution)).toBe('won');
      expect(await outcome(mission, [])).not.toBe('won');
    });

    it('loses with any part missing or a ramp dropped over the cup', async () => {
      for (const solution of [...without, ...onCup]) expect(await outcome(mission, solution)).not.toBe('won');
    });

    it('still wins with each part nudged 4 px along x, y or z', async () => {
      for (const solution of nudged) expect(await outcome(mission, solution)).toBe('won');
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
