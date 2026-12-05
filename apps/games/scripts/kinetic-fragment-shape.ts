import assert from 'node:assert/strict';
import type { Blueprint } from '../src/shared/machine.ts';

export function assertFragmentClone(source: Blueprint, fragment: Blueprint, previous: Blueprint) {
  assert.equal(fragment.parts.length, source.parts.length);
  assert.equal(fragment.links.length, source.links.length, 'Only internal connections are copied');
  const existing = new Set(
    [...previous.parts, ...previous.links, ...source.parts, ...source.links].map((item) => item.id),
  );
  const ids = [...fragment.parts, ...fragment.links].map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.match(id, /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
    assert.equal(existing.has(id), false, 'Every copied part and connection receives a new identity');
  }
  const mapping = new Map(source.parts.map((part, index) => [part.id, fragment.parts[index].id]));
  const dx = fragment.parts[0].x - source.parts[0].x,
    dy = fragment.parts[0].y - source.parts[0].y;
  for (const [index, part] of source.parts.entries()) {
    const copy = fragment.parts[index];
    assert.ok(
      Math.abs(copy.x - part.x - dx) < 1e-9 && Math.abs(copy.y - part.y - dy) < 1e-9,
      'One translation preserves the whole fragment',
    );
    assert.deepEqual({ ...copy, x: part.x, y: part.y }, { ...part, id: mapping.get(part.id) });
  }
  for (const [index, link] of source.links.entries())
    assert.deepEqual(
      fragment.links[index],
      {
        ...link,
        id: fragment.links[index].id,
        from: mapping.get(link.from),
        to: mapping.get(link.to),
      },
      'Copied links preserve exact rest lengths, types, named ports and source order',
    );
  return { dx, dy };
}
