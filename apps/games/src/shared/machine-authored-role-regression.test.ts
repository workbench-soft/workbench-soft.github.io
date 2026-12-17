import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredAt, authoredId } from './machine-authored.ts';
import { authoredLevelAt } from './machine-authored-public.ts';
import { validEvidenceRoles, resolveEvidenceRoles } from './machine-evidence-roles.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';
import { bodies } from './machine.ts';

const puzzle = AUTHORED.find(({ level }) => level.title === 'Two independent bounce paths');
if (!puzzle) throw Error('Missing published two-role reference mission');
const id = authoredId(AUTHORED.indexOf(puzzle));

describe('W02/C04 installed same-kind authored roles', () => {
  it('retains the original twins ID and publishes two distinct exact routes', () => {
    expect(authoredAt(-5)?.level.title).toBe('The twins');
    expect(authoredAt(-5)?.level.evidenceRoles).toBeUndefined();
    expect(puzzle.level.goals.map((goal) => goal.viaIds)).toEqual([['role-left'], ['role-right']]);
    expect(validEvidenceRoles(puzzle.level)).toBe(true);
    expect(authoredLevelAt(id)?.evidenceRoles).toEqual(puzzle.level.evidenceRoles);
  });

  it('binds by initial placement even after bodies move, never by list order', () => {
    const [left, right] = puzzle.solution;
    expect(left.x).toBe(300);
    expect(right.x).toBe(660);
    const live = bodies({ parts: [right, left], links: [] });
    const expected = new Map([
      ['role-left', left.id],
      ['role-right', right.id],
    ]);
    expect(resolveEvidenceRoles(puzzle.level, live)).toEqual(expected);
    live[0].x = left.x;
    live[1].x = right.x;
    expect(resolveEvidenceRoles(puzzle.level, live)).toEqual(expected);
    expect(resolveEvidenceRoles(puzzle.level, [left])).toBeUndefined();
    expect(resolveEvidenceRoles(puzzle.level, [left, { ...right, x: left.x }])).toBeUndefined();
  });

  it('completes the installed reference using the authoritative run', async () => {
    const result = await verifyAuthoredReference(id);
    expect(result.won).toBe(true);
    expect(result.completedGoals).toHaveLength(puzzle.level.goals.length);
  });
});
