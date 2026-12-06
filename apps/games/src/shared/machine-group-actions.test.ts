import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { planGroupAction } from './machine-group-actions.ts';
import { deleteGroup, duplicateGroup, groupFixture, groupLinkIds } from './machine-group-fixture.ts';
import { WORLD, type Blueprint } from './machine.ts';

describe('Atomic group Duplicate and Delete', () => {
  it('deletes all selected parts and incident links, preserving unrelated values and ordering', () => {
    const design = groupFixture();
    const before = structuredClone(design);
    const untouched = design.parts[0];
    const edit = deleteGroup(design.parts.slice(1, 3));
    expect(applyEdit(design, -1, edit)).toBe(true);
    expect(design.parts).toEqual([before.parts[0], before.parts[3]]);
    expect(design.parts[0]).toBe(untouched);
    expect(design.links).toEqual([]);
    expect(edit.bases).toEqual(before.parts.slice(1, 3));
  });

  it('copies settings and internal named links with one delta, omitting external attachments', () => {
    const design = groupFixture();
    const before = structuredClone(design);
    const edit = duplicateGroup(design.parts.slice(0, 3));
    const plan = planGroupAction(design, -1, edit, groupLinkIds());
    expect(plan.reason).toBeUndefined();
    expect(design).toEqual(before);
    expect(applyEdit(design, -1, edit, groupLinkIds())).toBe(true);
    expect(design.parts.slice(0, 4)).toEqual(before.parts);
    expect(design.parts.slice(4)).toEqual(
      before.parts.slice(0, 3).map((p) => ({ ...p, id: 'copy-' + p.id, x: p.x + 24, y: p.y + 24 })),
    );
    expect(design.links.slice(3)).toEqual(
      before.links
        .slice(0, 2)
        .map((link, i) => ({ ...link, id: 'copy-link-' + i, from: 'copy-' + link.from, to: 'copy-' + link.to })),
    );
    expect(design.links.some((link) => link.from === 'copy-latch' && link.to === 'outside')).toBe(false);
    expect(edit.bases).toEqual(before.parts.slice(0, 3));
  });

  it('keeps authoritative insertion order independent of selection order', () => {
    const first = groupFixture(),
      second = groupFixture();
    expect(applyEdit(first, -1, duplicateGroup(first.parts), groupLinkIds())).toBe(true);
    expect(applyEdit(second, -1, duplicateGroup(second.parts.toReversed()), groupLinkIds())).toBe(true);
    expect(second).toEqual(first);
  });

  it('rejects any locked, stale, missing or changed setting without partial mutation', () => {
    const changes = [
      (design: Blueprint) => {
        design.parts[2].x++;
      },
      (design: Blueprint) => {
        design.parts.splice(2, 1);
      },
      (design: Blueprint) => {
        design.parts[1].delayTicks = 60;
      },
    ];
    for (const command of [deleteGroup, duplicateGroup]) {
      for (const change of changes) {
        const design = groupFixture(),
          edit = command(design.parts);
        change(design);
        const before = structuredClone(design),
          parts = design.parts,
          links = design.links;
        expect(applyEdit(design, -1, edit)).toBe(false);
        expect(design).toEqual(before);
        expect(design.parts).toBe(parts);
        expect(design.links).toBe(links);
      }
      const design = groupFixture();
      design.parts[0].id = 'challenge-locked';
      expect(applyEdit(design, -1, command(design.parts))).toBe(false);
    }
  });

  it('rejects colliding IDs, out-of-bounds copies and failed link-ID allocation atomically', () => {
    const design = groupFixture(),
      before = structuredClone(design);
    const edit = duplicateGroup(design.parts.slice(0, 3));
    expect(applyEdit(design, -1, { ...edit, ids: ['outside', 'new-timer', 'new-latch'] })).toBe(false);
    expect(applyEdit(design, -1, { ...edit, ids: ['challenge-copy', 'new-timer', 'new-latch'] })).toBe(false);
    expect(applyEdit(design, -1, { ...edit, dx: WORLD })).toBe(false);
    for (const id of ['wire-a', 'bad id', '']) expect(applyEdit(design, -1, edit, () => id)).toBe(false);
    expect(applyEdit(design, -1, edit, () => 'same-link')).toBe(false);
    expect(design).toEqual(before);
  });
});
