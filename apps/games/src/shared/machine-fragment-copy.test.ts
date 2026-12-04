import { describe, expect, it, vi } from 'vitest';
import { WORLD } from './machine.ts';
import { extractFragment, remapFragment } from './machine-fragment.ts';
import { fragmentDesign, fragmentId, fragmentIds, fragmentSelection } from './machine-fragment-fixture.ts';

describe('Selection extraction and identity remapping', () => {
  it('keeps source order, internal connections and settings while reporting every omitted external link', () => {
    const design = fragmentDesign(),
      before = structuredClone(design);
    const ids = design.parts
      .slice(0, 6)
      .map((part) => part.id)
      .toReversed();
    const extracted = extractFragment(design, ids)!;
    expect(extracted.externalLinks).toBe(1);
    expect(extracted.fragment.design).toStrictEqual({
      parts: design.parts.slice(0, 6),
      links: design.links.slice(0, 3),
    });
    extracted.fragment.design.parts[0].x++;
    extracted.fragment.design.links[0].length++;
    expect(design).toStrictEqual(before);
  });

  it('refuses empty, duplicate, missing or locked selection members without copying a partial group', () => {
    const design = fragmentDesign();
    design.parts.push({ id: 'challenge-fixed', kind: 'ball', x: 10, y: 10, a: 0 });
    for (const ids of [[], ['source', 'source'], ['source', 'missing'], ['source', 'challenge-fixed']])
      expect(extractFragment(design, ids)).toBeUndefined();
  });

  it('generates each fresh ID exactly once and translates all members while preserving links and their order', () => {
    const { fragment } = fragmentSelection(),
      before = structuredClone(fragment);
    const makeId = vi.fn<() => string>(fragmentIds());
    const copied = remapFragment(fragment, 24, -8, makeId)!;
    const source = fragment.design;
    expect(makeId).toHaveBeenCalledTimes(source.parts.length + source.links.length);
    expect(copied.parts).toStrictEqual(
      source.parts.map((part, i) => ({ ...part, id: fragmentId(1000 + i), x: part.x + 24, y: part.y - 8 })),
    );
    const ids = new Map(source.parts.map((part, i) => [part.id, copied.parts[i].id]));
    expect(copied.links).toStrictEqual(
      source.links.map((link, i) => ({
        ...link,
        id: fragmentId(1000 + source.parts.length + i),
        from: ids.get(link.from),
        to: ids.get(link.to),
      })),
    );
    expect(fragment).toStrictEqual(before);
  });

  it('refuses an out-of-world common translation and invalid/reused identities without clamping', () => {
    const { fragment } = fragmentSelection();
    fragment.design.parts[0].x = WORLD;
    const before = structuredClone(fragment);
    for (const [dx, dy] of [
      [1, 0],
      [0, Infinity],
      [NaN, 0],
      [2 * WORLD + 1, 0],
    ])
      expect(remapFragment(fragment, dx, dy, fragmentIds())).toBeUndefined();
    for (const makeId of [
      () => 'bad',
      () => fragmentId(1),
      () => {
        throw new Error('unavailable');
      },
    ])
      expect(remapFragment(fragment, 0, 0, makeId)).toBeUndefined();
    expect(fragment).toStrictEqual(before);
    const collision = {
      ...fragment,
      design: { parts: [{ ...fragment.design.parts[0], id: fragmentId(1000) }], links: [] },
    };
    expect(remapFragment(collision, 0, 0, fragmentIds())).toBeUndefined();
  });
});
