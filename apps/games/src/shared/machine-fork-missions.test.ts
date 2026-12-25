import { describe, expect, it } from 'vitest';
import { AUTHORED_LEVELS, authoredId } from './machine-authored-public.ts';
import { blueprintForkPayload } from './machine-blueprint-backup.ts';
import { matchesEditBase, samePose } from './machine-edit-base.ts';
import { forkRecord } from './machine-fork-design.ts';
import { levelBlueprint } from './machine-levels.ts';
import { normalQuat } from './machine-space.ts';
import type { Part } from './machine.ts';

const fork = (level: number) => {
  const design = levelBlueprint(level);
  const payload = blueprintForkPayload({ schemaVersion: 1, catalogVersion: 1, name: 'x', savedAt: 1, level, design });
  return forkRecord(JSON.parse(JSON.stringify(payload)));
};

describe('opening a mission as a new workshop', () => {
  it('accepts the starting scene of every authored mission', () => {
    const refused = AUTHORED_LEVELS.flatMap(({ title }, index) => (fork(authoredId(index)) ? [] : [title]));
    expect(refused).toEqual([]);
  });

  it('takes a turn that was normalised again as the same pose, and a real turn as another', () => {
    const part = levelBlueprint(-403).parts.find((item) => item.q)!;
    const again: Part = { ...part, q: normalQuat(normalQuat(part.q!)) };
    expect(matchesEditBase(part, again)).toBe(true);
    const [x, y, z, w] = part.q!;
    expect(samePose(part, { ...part, q: normalQuat([x + 1e-6, y, z, w]) })).toBe(false);
    expect(samePose(part, { ...part, q: undefined })).toBe(false);
    expect(samePose(part, { ...part, x: part.x + 1e-9 })).toBe(false);
  });
});
