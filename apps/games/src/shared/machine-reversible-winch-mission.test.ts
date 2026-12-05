import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { REVERSIBLE_WINCH_MISSION } from './machine-authored-reversible-winch.ts';
import { applyEdit } from './machine-commands.ts';
import { levelBlueprint } from './machine-levels.ts';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { completedGoals, reached } from './machine-objectives.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';

const id = authoredId(AUTHORED.findIndex((puzzle) => puzzle === REVERSIBLE_WINCH_MISSION));

function reference() {
  const design = levelBlueprint(id);
  for (const part of REVERSIBLE_WINCH_MISSION.solution) expect(applyEdit(design, id, { t: 'put', part })).toBe(true);
  for (const [from, to] of REVERSIBLE_WINCH_MISSION.solutionWires!)
    expect(applyEdit(design, id, { t: 'link', from, to }, () => from + to)).toBe(true);
  return design;
}

function run(design: Blueprint) {
  const live = bodies(design);
  const first = [0, 0];
  for (let tick = 1; tick <= 900; tick++) {
    step(live, design.links);
    const won = reached(id, live);
    for (const goal of completedGoals(live)) if (!first[goal]) first[goal] = tick;
    if (won) return { won, first, live };
  }
  return { won: false, first, live };
}

describe('W03 two-phase winch training', () => {
  it('physically lowers the load before the upward objective and verifies through the authority twice', async () => {
    const design = reference();
    expect(reached(id, bodies(design))).toBe(false);
    const result = run(design);
    expect(result.won).toBe(true);
    expect(result.first[0]).toBeGreaterThan(30);
    expect(result.first[0]).toBeLessThan(result.first[1]);
    expect(result.first[1]).toBeGreaterThan(61);
    expect(run(design)).toEqual(result);
    const report = await verifyAuthoredReference(id);
    expect(report.won).toBe(true);
    expect(report.resources).toMatchObject({ parts: 4, bodies: 4, constraints: 1 });
    expect(await verifyAuthoredReference(id)).toEqual(report);
  });

  it('rejects each missing connection, the empty construction and a permanently low input', () => {
    const design = reference();
    expect(run(levelBlueprint(id)).won).toBe(false);
    for (const missing of design.links)
      expect(run({ ...design, links: design.links.filter((link) => link !== missing) }).won).toBe(false);
    const off = structuredClone(design);
    off.parts.find((part) => part.id === 'challenge-switch')!.switchOn = false;
    expect(run(off).won).toBe(false);
    const bypass = structuredClone(design);
    bypass.links = bypass.links.filter((link) => link.from !== 'challenge-timer');
    expect(applyEdit(bypass, id, { t: 'link', from: 'challenge-switch', to: 'solution-winch' })).toBe(true);
    expect(run(bypass).won).toBe(false);
  });
});
