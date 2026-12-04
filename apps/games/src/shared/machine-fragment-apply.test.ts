import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { applyDeleteParts, applyInsertFragment } from './machine-fragment-apply.ts';
import { fragmentDesign, fragmentInsert, fragmentId } from './machine-fragment-fixture.ts';

describe('Atomic selection design mutations', () => {
  it('deletes every selected part and incident link while preserving unselected entities', () => {
    const design = fragmentDesign(),
      before = structuredClone(design);
    const bases = before.parts.slice(0, 6).toReversed();
    expect(applyEdit(design, -1, { t: 'delete-parts', bases })).toBe(true);
    expect(design).toStrictEqual({ parts: [before.parts[6]], links: [] });
    expect(bases).toStrictEqual(before.parts.slice(0, 6).toReversed());
  });

  it('rejects the entire delete for a stale, absent, locked or repeated member', () => {
    const source = fragmentDesign();
    source.parts.push({ id: 'challenge-locked', kind: 'ball', x: 10, y: 10, a: 0 });
    const good = source.parts[0],
      clutch = source.parts[3];
    for (const bases of [
      [],
      [good, good],
      [good, { ...clutch, clutchTorque: 8 }],
      [good, { ...clutch, id: 'missing' }],
      [good, source.parts.at(-1)!],
      [good, { ...clutch, futureSetting: 1 }],
    ]) {
      const design = structuredClone(source);
      expect(applyDeleteParts(design, { t: 'delete-parts', bases })).toBe(false);
      expect(design).toStrictEqual(source);
    }
  });

  it('appends the entire ordered fragment with exact settings and stored lengths through the shared applyEdit boundary', () => {
    const design = fragmentDesign(),
      before = structuredClone(design),
      command = fragmentInsert();
    const expected = structuredClone({
      parts: [...before.parts, ...command.fragment.parts],
      links: [...before.links, ...command.fragment.links],
    });
    expect(applyEdit(design, -1, command)).toBe(true);
    expect(design).toStrictEqual(expected);
    command.fragment.parts[0].x++;
    command.fragment.links[0].length++;
    expect(design).toStrictEqual(expected);
  });

  it('rejects globally colliding IDs and external endpoints without inserting any members', () => {
    const original = fragmentInsert();
    const source = fragmentDesign();
    source.parts[6].id = fragmentId(1000);
    source.links[3].to = fragmentId(1000);
    expect(applyInsertFragment(source, -1, original)).toBe(false);
    for (const mutate of [
      (c: typeof original) => {
        c.fragment.links[0].id = c.fragment.parts[0].id;
      },
      (c: typeof original) => {
        c.fragment.links[0].to = 'outside';
      },
      (c: typeof original) => {
        c.fragment.parts[0].id = 'challenge-copy';
      },
      (c: typeof original) => {
        Object.assign(c.fragment.parts[0], { mass: 100 });
      },
    ]) {
      const command = structuredClone(original),
        design = fragmentDesign(),
        before = structuredClone(design);
      mutate(command);
      expect(applyInsertFragment(design, -1, command)).toBe(false);
      expect(design).toStrictEqual(before);
    }
    const cross = fragmentDesign(),
      before = structuredClone(cross);
    cross.links[0].id = original.fragment.parts[0].id;
    const collision = structuredClone(cross);
    expect(applyInsertFragment(cross, -1, original)).toBe(false);
    expect(cross).toStrictEqual(collision);
    expect(cross.parts).toStrictEqual(before.parts);
  });
});
