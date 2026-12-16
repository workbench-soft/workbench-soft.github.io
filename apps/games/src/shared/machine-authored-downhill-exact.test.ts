import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredAt, authoredId } from './machine-authored.ts';
import { authoredLevelAt } from './machine-authored-public.ts';
import { DOWNHILL_EXACT } from './machine-authored-downhill-exact.ts';
import { resolveEvidenceRoles, validEvidenceRoles } from './machine-evidence-roles.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';

describe('W02 exact downhill handoff revision', () => {
  it('preserves historical -165 and publishes a separately versioned route', () => {
    expect(authoredAt(-165)?.level.title).toBe('Continuous downhill handoff');
    expect(authoredAt(-165)?.level.goals[0].viaIds).toBeUndefined();
    expect(DOWNHILL_EXACT.solution).toEqual(authoredAt(-165)?.solution);
    expect(DOWNHILL_EXACT.level.goals[0].viaIds).toEqual(['role-entry', 'role-exit']);
    expect(validEvidenceRoles(DOWNHILL_EXACT.level)).toBe(true);
    const id = authoredId(AUTHORED.indexOf(DOWNHILL_EXACT));
    expect(id).toBeLessThan(-165);
    expect(authoredLevelAt(id)?.evidenceRoles).toEqual(DOWNHILL_EXACT.level.evidenceRoles);
  });

  it('binds both ramps by initial zone, not their order or arbitrary IDs', () => {
    const [entry, exit] = DOWNHILL_EXACT.solution;
    expect(resolveEvidenceRoles(DOWNHILL_EXACT.level, [exit, entry])).toEqual(
      new Map([
        ['role-entry', entry.id],
        ['role-exit', exit.id],
      ]),
    );
    expect(resolveEvidenceRoles(DOWNHILL_EXACT.level, [entry])).toBeUndefined();
    expect(resolveEvidenceRoles(DOWNHILL_EXACT.level, [entry, { ...exit, x: entry.x }])).toBeUndefined();
  });

  it('wins using real authoritative physics and both installed route roles', async () => {
    const id = authoredId(AUTHORED.indexOf(DOWNHILL_EXACT));
    const result = await verifyAuthoredReference(id);
    expect(result.won).toBe(true);
    expect(result.completedGoals).toHaveLength(1);
  });
});
