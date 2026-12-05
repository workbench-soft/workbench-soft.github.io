import assert from 'node:assert/strict';
import type { Blueprint } from '../src/shared/machine.ts';
import type { HistoryCommand } from './kinetic-history-observer.ts';

export function assertGroupCopy(before: Blueprint, after: Blueprint, command: HistoryCommand, selected: string[]) {
  const edit = command.edit;
  assert.equal(edit?.t, 'duplicate-parts');
  assert.ok(edit?.bases && edit.ids && typeof edit.dx === 'number' && typeof edit.dy === 'number');
  const { bases, ids, dx, dy } = edit;
  assert.deepEqual(bases.map((part) => part.id).toSorted(), selected.toSorted());
  assert.equal(new Set(ids).size, bases.length, 'Every copied part has its own new ID');
  assert.ok(Math.hypot(dx, dy) > 0, 'Copies have a visible common offset');
  const mapping = new Map(bases.map((part, index) => [part.id, ids[index]]));
  const copies = before.parts
    .filter((part) => selected.includes(part.id))
    .map((base) => {
      assert.deepEqual(
        base,
        bases.find((part) => part.id === base.id),
      );
      const id = mapping.get(base.id)!;
      assert.ok(!before.parts.some((part) => part.id === id));
      return { ...base, id, x: base.x + dx, y: base.y + dy };
    });
  assert.deepEqual(after.parts, [...before.parts, ...copies], 'Originals and complete copied settings are intact');
  const internal = before.links.filter((link) => selected.includes(link.from) && selected.includes(link.to));
  const added = after.links.slice(before.links.length);
  assert.deepEqual(after.links.slice(0, before.links.length), before.links, 'Every original link remains unchanged');
  assert.equal(added.length, internal.length, 'Only internal links are duplicated');
  const linkIds = new Set(before.links.map((link) => link.id));
  for (const [index, original] of internal.entries()) {
    const copy = added[index];
    assert.ok(!linkIds.has(copy.id), 'Each copied link has a fresh ID');
    linkIds.add(copy.id);
    assert.deepEqual(copy, {
      ...original,
      id: copy.id,
      from: mapping.get(original.from),
      to: mapping.get(original.to),
    });
  }
  return ids;
}

export const withoutGroup = (design: Blueprint, ids: string[]): Blueprint => ({
  parts: design.parts.filter((part) => !ids.includes(part.id)),
  links: design.links.filter((link) => !ids.includes(link.from) && !ids.includes(link.to)),
});
