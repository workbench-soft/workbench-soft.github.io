import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { decodeBackup } from './machine-blueprint-backup.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { extractFragment } from './machine-fragment-extract.ts';
import { remapFragment } from './machine-fragment-remap.ts';
import type { Blueprint, Part } from './machine.ts';

const part = (id: string, x: number): Part => ({ id, x, y: 200, a: 0, kind: 'ball' });
const group = { id: 'assembly', name: 'Assembly', members: ['a', 'b', 'c'] };
const design = (): Blueprint => ({ parts: [part('a', 200), part('b', 300), part('c', 400)], links: [] });
const groupEdit = { t: 'save-part-group', group };

describe('Saved part groups', () => {
  it('validates the entire membership and keeps the original design on rejection', () => {
    const blueprint = design();
    for (const members of [['a'], ['a', 'a'], ['a', 'missing'], ['a', 'locked-1']])
      expect(applyEdit(blueprint, -1, { ...groupEdit, group: { ...group, members } })).toBe(false);
    expect(blueprint).toEqual(design());
    expect(applyEdit(blueprint, -1, groupEdit)).toBe(true);
    expect(applyEdit(blueprint, -1, { ...groupEdit, group: { ...group, id: 'second' } })).toBe(false);
    expect(isBlueprint({ ...blueprint, groups: [{ ...group, members: ['a', 'missing'] }] })).toBe(false);
    expect(blueprint.groups).toEqual([group]);
  });

  it('keeps membership during transforms, copies full groups and prunes deleted members', () => {
    const blueprint = design();
    expect(applyEdit(blueprint, -1, groupEdit)).toBe(true);
    const base = blueprint.parts[0];
    expect(applyEdit(blueprint, -1, { t: 'edit', base, part: { ...base, x: 210, a: 0.2 } })).toBe(true);
    expect(blueprint.parts.slice(1)).toEqual(design().parts.slice(1));
    const bases = [...blueprint.parts];
    expect(applyEdit(blueprint, -1, { t: 'translate-parts', bases, dx: 12, dy: 0 })).toBe(true);
    expect(blueprint.groups).toEqual([group]);
    const ids = ['a-copy', 'b-copy', 'c-copy'];
    expect(applyEdit(blueprint, -1, { t: 'duplicate-parts', bases: blueprint.parts, dx: 24, dy: 24, ids })).toBe(true);
    const copied = { ...group, id: ids[0], members: ids };
    expect(blueprint.groups).toEqual([group, copied]);
    expect(applyEdit(blueprint, -1, { t: 'delete', id: 'a' })).toBe(true);
    expect(blueprint.groups?.[0].members).toEqual(['b', 'c']);
    expect(applyEdit(blueprint, -1, { t: 'delete-parts', bases: blueprint.parts.slice(0, 2) })).toBe(true);
    expect(blueprint.groups).toEqual([copied]);
  });

  it('round-trips a backup and transfers complete groups through the clipboard', () => {
    const blueprint = { ...design(), groups: [group] };
    const backup = { schemaVersion: 1, catalogVersion: 1, name: 'Test', savedAt: 0, level: -1, design: blueprint };
    expect(decodeBackup(backup).design).toEqual(blueprint);
    expect(extractFragment(blueprint, ['a', 'b'])?.fragment.design.groups).toBeUndefined();
    const result = extractFragment(blueprint, group.members)!;
    const ids = group.members.map((_, index) => 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaa' + index);
    let index = 0;
    const copy = remapFragment(result.fragment, 20, 20, () => ids[index++])!;
    expect(applyEdit(blueprint, -1, { t: 'insert-fragment', fragment: copy })).toBe(true);
    expect(blueprint.groups[1]).toEqual({ ...group, id: ids[0], members: ids });
  });
});
