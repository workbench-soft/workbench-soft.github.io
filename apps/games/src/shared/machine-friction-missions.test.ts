import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { FRICTION_CLUTCH_MISSIONS } from './machine-authored-friction-clutch.ts';
import { applyEdit } from './machine-commands.ts';
import { levelBlueprint } from './machine-levels.ts';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { reached } from './machine-objectives.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';

const cases = FRICTION_CLUTCH_MISSIONS.map((puzzle) => ({
  puzzle,
  id: authoredId(AUTHORED.indexOf(puzzle)),
}));

function reference({ puzzle, id }: (typeof cases)[number]) {
  const design = levelBlueprint(id);
  for (const part of puzzle.solution) expect(applyEdit(design, id, { t: 'put', part })).toBe(true);
  for (const [from, to] of puzzle.solutionWires!)
    expect(applyEdit(design, id, { t: 'link', from, to }, () => from + to)).toBe(true);
  return design;
}

function run(id: number, design: Blueprint, ticks = 900) {
  const live = bodies(design);
  for (let tick = 1; tick <= ticks; tick++) {
    step(live, design.links);
    if (reached(id, live)) return { won: true, tick, live };
  }
  return { won: false, tick: ticks, live };
}

describe('W03 friction clutch learning and combined missions', () => {
  it.each(cases)('verifies $puzzle.level.title through the authority and replays it', async (entry) => {
    const design = reference(entry);
    const result = run(entry.id, design);
    expect(result.won).toBe(true);
    expect(result.tick).toBeGreaterThan(12);
    expect(run(entry.id, design)).toEqual(result);
    expect(run(entry.id, { ...design, links: design.links.toReversed() }).won).toBe(true);
    const report = await verifyAuthoredReference(entry.id);
    expect(report.won).toBe(true);
    expect(report.resources).toMatchObject({
      parts: design.parts.length,
      bodies: design.parts.length + 3,
      constraints: 5,
    });
    expect(await verifyAuthoredReference(entry.id)).toEqual(report);
  });

  it.each(cases)('rejects empty, disconnected and permanently low $puzzle.level.title', (entry) => {
    const design = reference(entry);
    expect(run(entry.id, levelBlueprint(entry.id)).won).toBe(false);
    for (const missing of design.links)
      expect(run(entry.id, { ...design, links: design.links.filter((link) => link !== missing) }).won).toBe(false);
    const off = structuredClone(design);
    off.parts.find((part) => part.id === 'challenge-switch')!.switchOn = false;
    expect(run(entry.id, off).won).toBe(false);
  });

  it.each(cases)('rejects a spinning receiver driven around the clutch in $puzzle.level.title', (entry) => {
    const bypass = reference(entry);
    bypass.links = bypass.links.filter((link) => link.to !== 'challenge-receiver');
    expect(applyEdit(bypass, entry.id, { t: 'link', from: 'challenge-drive', to: 'challenge-receiver' })).toBe(true);
    const result = run(entry.id, bypass);
    const target = result.live.find((part) => part.id === 'challenge-receiver')!;
    const threshold = entry.puzzle.level.goals[0].spin!;
    expect(target.spin * Math.sign(threshold)).toBeGreaterThan(Math.abs(threshold));
    expect(result.won).toBe(false);
  });

  it('requires the delayed low-to-high sequence against the opposing motor', () => {
    const entry = cases[1];
    const bypass = reference(entry);
    bypass.links = bypass.links.filter((link) => link.from !== 'challenge-timer');
    expect(applyEdit(bypass, entry.id, { t: 'link', from: 'challenge-switch', to: 'solution-clutch' })).toBe(true);
    const result = run(entry.id, bypass);
    expect(result.live.find((part) => part.id === 'challenge-receiver')!.spin).toBeLessThan(-2.6);
    expect(result.won).toBe(false);
  });
});
