import { describe, expect, it } from 'vitest';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { verifyGeneratedReference } from './machine-generated-reference.ts';
import { missionRevision } from './machine-mission-contract.ts';
import type { Part } from './machine.ts';
import { verifyReference } from './machine-reference-verification.ts';
import { resolveTerrain } from './machine-terrain-resolve.ts';
import { v3Reference } from './machine-v3-reference.ts';
import { V3_COUNT, v3LevelId } from './machine-v3-id.ts';
import { V3_VARIANTS, v3Shape } from './machine-v3-shape.ts';

const ids = Array.from({ length: V3_COUNT }, (_, index) => v3LevelId(index + 1));
const TILT = (5 * Math.PI) / 180;
const MOVES = [{ x: 8 }, { x: -8 }, { y: 8 }, { y: -8 }, { a: TILT }, { a: -TILT }] as const;

async function outcome(id: number, solution: Part[]) {
  try {
    return (await verifyReference(id, { ...v3Reference(id), solution })).won ? 'won' : 'lost';
  } catch {
    return 'refused';
  }
}
const wins = async (id: number, solution: Part[]) => (await outcome(id, solution)) === 'won';

/** What is wrong with one board, or nothing. */
async function problems(id: number) {
  const { level, solution } = v3Reference(id);
  const found: string[] = [];
  const issue = authoredMissionIssue({ level, solution });
  if (issue) found.push(issue);
  const reference = await verifyGeneratedReference(id);
  if (!reference.won || reference.traceTruncated) found.push('unsolved');
  for (const [index, part] of solution.entries()) {
    const without = solution.filter((item) => item !== part);
    if (await wins(id, without)) found.push('won without ' + part.kind);
    for (const move of MOVES) {
      const [key, by] = Object.entries(move)[0] as ['x' | 'y' | 'a', number];
      const moved = solution.map((item, at) => (at === index ? { ...item, [key]: item[key] + by } : item));
      if (!(await wins(id, moved))) found.push(`${part.kind} ${key} ${by}`);
    }
  }
  const wrong = resolveTerrain(level).sockets.find((socket) => socket.id === 'niche-high');
  if (wrong) {
    const ramp = { ...solution[0]!, x: wrong.x, y: wrong.y, a: wrong.a! };
    const result = await outcome(id, [ramp, ...solution.slice(1)]);
    if (result !== 'lost') found.push('wrong niche: ' + result);
  }
  return found.map((text) => v3Shape(id).seed + ': ' + text);
}

// Every board that a player can open is solved here, so this is the whole V3 corpus.
describe('W17 CH07 wall boards', () => {
  describe.each(V3_VARIANTS)('%s', (variant) => {
    const mine = ids.filter((id) => v3Shape(id).variant === variant);
    it.each([0, 1, 2, 3])(
      'solves every board, also 8 units or 5 degrees off, part %i of 4',
      async (part) => {
        const found: string[] = [];
        for (const id of mine.filter((_, index) => index % 4 === part)) found.push(...(await problems(id)));
        expect(found).toEqual([]);
      },
      60_000,
    );
  });

  it('gives every number another board', async () => {
    const revisions = await Promise.all(ids.map((id) => missionRevision(v3Reference(id))));
    expect(new Set(revisions).size).toBe(V3_COUNT);
  });
});
