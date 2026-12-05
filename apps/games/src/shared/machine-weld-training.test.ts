import { describe, expect, it } from 'vitest';
import { RIGID_MOUNT_MISSION, WELD_MISSION } from './machine-authored-weld.ts';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { applyEdit } from './machine-commands.ts';
import { contacted } from './machine-contacts.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { step } from './machine-physics.ts';
import { part, type Authored } from './machine-puzzle-builder.ts';
import { bodies, type Blueprint } from './machine.ts';

function fixture(puzzle = RIGID_MOUNT_MISSION): Blueprint {
  const design: Blueprint = { parts: structuredClone([...puzzle.level.parts, ...puzzle.solution]), links: [] };
  for (const [from, to] of puzzle.solutionWires ?? []) {
    expect(applyEdit(design, -1, { t: 'link', from, to }, () => 'brace')).toBe(true);
  }
  return design;
}

function simulate(design: Blueprint, puzzle: Authored = RIGID_MOUNT_MISSION) {
  const live = bodies(design);
  let firstWin = 0;
  for (let tick = 1; tick <= 600; tick++) {
    step(live, design.links);
    const won = evaluateLevelGoals(puzzle.level, live, (id, kind) => contacted(live, id, kind));
    if (won && !firstWin) firstWin = tick;
  }
  return { live, firstWin };
}

describe('W03 rigid bracket training', () => {
  it('holds the crate against the impact and lets the ball settle on its fixed platform', () => {
    const design = fixture();
    const result = simulate(design);
    expect(result.firstWin).toBeGreaterThan(30);
    expect(result.firstWin).toBeLessThan(600);
    const crate = result.live.find((body) => body.id === 'challenge-crate')!;
    const ball = result.live.find((body) => body.id === 'challenge-ball')!;
    expect(crate.x).toBeCloseTo(480, 1);
    expect(crate.y).toBeCloseTo(340, 1);
    expect(crate.a).toBeCloseTo(0, 2);
    expect(ball.y).toBeCloseTo(294, 0);
    expect(Math.hypot(ball.vx, ball.vy)).toBeLessThan(5);
    expect(simulate(design)).toEqual(result);
  });

  it('cannot win without the weld or its supporting bracket', () => {
    const design = fixture();
    expect(simulate({ ...design, links: [] }).firstWin).toBe(0);
    const empty = { parts: structuredClone(RIGID_MOUNT_MISSION.level.parts), links: [] };
    expect(simulate(empty).firstWin).toBe(0);
  });

  it('rejects using the bracket as an unwelded shelf below the crate', () => {
    const design = fixture();
    const bracket = design.parts.find((body) => body.kind === 'rigidMount')!;
    bracket.x = 480;
    bracket.y = 374;
    design.links = [];
    expect(simulate(design).firstWin).toBe(0);
  });

  it('requires the lift weld and disallows replacing its supplied geometry with a pushing bypass', () => {
    const design = fixture(WELD_MISSION);
    const id = authoredId(AUTHORED.indexOf(WELD_MISSION));
    expect(simulate(design, WELD_MISSION).firstWin).toBeGreaterThan(0);
    expect(simulate({ ...design, links: [] }, WELD_MISSION).firstWin).toBe(0);
    const pusher = part('player-pusher', 'rigidLift', 480, 380, -Math.PI / 2);
    expect(applyEdit(design, id, { t: 'put', part: pusher })).toBe(false);
    expect(applyEdit(design, id, { t: 'edit', part: { ...pusher, id: 'challenge-bracket' } })).toBe(false);
  });
});
