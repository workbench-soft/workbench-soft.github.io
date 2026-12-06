import { describe, expect, it } from 'vitest';
import { authoredAt } from './machine-authored.ts';
import { conceptFingerprint } from './machine-curated-fingerprint.ts';

describe('W05 concept fingerprints', () => {
  it('does not count a renamed, translated or mirrored challenge as another idea', async () => {
    const level = structuredClone(authoredAt(-55)!.level);
    const before = await conceptFingerprint(level);
    level.title = 'Another name';
    level.description = 'Different presentation';
    level.hint = 'A different explanation';
    level.parts = level.parts.toReversed();
    level.goals = level.goals.toReversed();
    for (const part of level.parts) {
      part.x = 900 - part.x;
      part.y += 30;
      part.a = -part.a;
    }
    for (const goal of level.goals) {
      goal.x = 900 - goal.x;
      goal.y += 30;
    }
    const renamed = JSON.parse(
      JSON.stringify(level).replaceAll('role-logic', 'role-renamed').replaceAll('challenge-a', 'challenge-renamed'),
    );
    expect(await conceptFingerprint(renamed)).toBe(before);
  });

  it('normalizes explicit default settings and renamed or reordered roles', async () => {
    const original = authoredAt(-55)!.level;
    const changed = structuredClone(original);
    changed.parts.find((part) => part.id === 'challenge-b')!.switchOn = false;
    changed.evidenceRoles = changed.evidenceRoles!.toReversed();
    expect(await conceptFingerprint(changed)).toBe(await conceptFingerprint(original));
  });

  it('distinguishes actual timing, resource, payload and goal requirements', async () => {
    const original = authoredAt(-61)!.level;
    const baseline = await conceptFingerprint(original);
    const timing = structuredClone(original);
    timing.goals[0].evidence = {
      schemaVersion: 1,
      sequence: [{ ...timing.goals[0].evidence!.sequence![0], minDuration: 60 }],
    };
    const budget = { ...original, wires: original.wires! + 1 };
    const objective = { ...original, goals: original.goals.map((goal) => ({ ...goal, spin: -3 })) };
    expect(await conceptFingerprint(timing)).not.toBe(baseline);
    expect(await conceptFingerprint(budget)).not.toBe(baseline);
    expect(await conceptFingerprint(objective)).not.toBe(baseline);
  });
});
