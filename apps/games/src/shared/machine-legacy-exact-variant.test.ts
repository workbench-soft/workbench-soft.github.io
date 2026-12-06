import { describe, expect, it } from 'vitest';
import { ADVANCED } from './machine-authored-advanced.ts';
import { exactLegacyVariant } from './machine-legacy-exact-variant.ts';
import { AUTHORED, authoredAt } from './machine-authored.ts';
import { EXACT_LEGACY_EXAMPLES } from './machine-authored-exact-legacy-examples.ts';

describe('W02 append-only exact legacy revisions', () => {
  it('preserves the historical rules and binds the relay to ordered editable roles', () => {
    const legacy = structuredClone(ADVANCED[1]);
    const variant = exactLegacyVariant(ADVANCED[1]);
    expect(ADVANCED[1]).toEqual(legacy);
    expect(variant?.level.goals[0].viaIds).toEqual(['role-hamster', 'role-beam']);
    expect(variant?.level.evidenceRoles).toEqual([
      { id: 'role-hamster', kind: 'hamster' },
      { id: 'role-beam', kind: 'beam' },
    ]);
    expect(variant?.solution).toEqual(legacy.solution);
    expect(authoredAt(-7)).toBe(ADVANCED[1]);
    expect(AUTHORED).toContain(EXACT_LEGACY_EXAMPLES[1]);
  });

  it('binds a unique locked source without inventing a player role', () => {
    const variant = exactLegacyVariant(ADVANCED[2]);
    expect(variant?.level.goals[0].viaIds).toEqual(['challenge-ball']);
    expect(variant?.level.evidenceRoles).toBeUndefined();
  });

  it('refuses ambiguous sources and inventories with multiple editable candidates', () => {
    const duplicate = structuredClone(ADVANCED[0]);
    duplicate.level.inventory = { cushion: 2 };
    expect(exactLegacyVariant(duplicate)).toBeUndefined();
    const locked = structuredClone(ADVANCED[2]);
    locked.level.parts.push({ ...locked.level.parts[0], id: 'challenge-other-ball' });
    expect(exactLegacyVariant(locked)).toBeUndefined();
    expect(exactLegacyVariant(EXACT_LEGACY_EXAMPLES[0])).toBeUndefined();
  });
});
