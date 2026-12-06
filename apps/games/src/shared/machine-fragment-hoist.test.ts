import { describe, expect, it } from 'vitest';
import type { Blueprint } from './machine.ts';
import { extractFragment, remapFragment } from './machine-fragment.ts';
import { applyInsertFragment } from './machine-fragment-apply.ts';
import { makeHoistLink } from './machine-hoist-rules.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { fragmentIds, fragmentInsert } from './machine-fragment-fixture.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyRedo,
  historyRestart,
} from '../../worker/machine-history-fixture.ts';

function hoist(): Blueprint {
  return {
    parts: [
      { id: 'hoist', kind: 'liftingBlock', x: 400, y: 100, a: Math.PI / 2 },
      { id: 'left', kind: 'ball', x: 400, y: 300, a: 0 },
      { id: 'right', kind: 'ball', x: 400, y: 320, a: 0 },
    ],
    links: [
      { id: 'left-rope', from: 'hoist', to: 'left', type: 'hoistLeft', length: 248 },
      { id: 'right-rope', from: 'hoist', to: 'right', type: 'hoistRight', length: 172 },
    ],
  };
}

describe('Copied hoist port identity and editable drafts', () => {
  it('retains only the selected right port rather than choosing the omitted left port', () => {
    const design = hoist(),
      before = structuredClone(design);
    const copied = extractFragment(design, ['right', 'hoist'])!;
    expect(copied.externalLinks).toBe(1);
    const fragment = remapFragment(copied.fragment, 24, 24, fragmentIds())!;
    expect(makeHoistLink(fragment.parts[0], fragment.parts[1], [], 240, 'default')?.type).toBe('hoistLeft');
    expect(applyInsertFragment(design, -1, { t: 'insert-fragment', fragment })).toBe(true);
    expect(design.parts).toStrictEqual([...before.parts, ...fragment.parts]);
    expect(design.links).toStrictEqual([...before.links, ...fragment.links]);
    expect(design.links.at(-1)).toMatchObject({ type: 'hoistRight', length: 172 });
  });

  it('preserves an existing incomplete/invalid draft while admitting an unrelated valid fragment', () => {
    const design = hoist();
    design.links.pop();
    design.parts[1].x += 150;
    expect(mechanicalRunIssue(design, -1)).toBeDefined();
    const before = structuredClone(design),
      command = fragmentInsert();
    expect(applyInsertFragment(design, -1, command)).toBe(true);
    expect(design.parts.slice(0, before.parts.length)).toStrictEqual(before.parts);
    expect(design.links.slice(0, before.links.length)).toStrictEqual(before.links);
  });

  it('refuses forged hoist direction and an occupied requested side without partial insertion', () => {
    const copied = extractFragment(hoist(), ['hoist', 'left', 'right'])!.fragment;
    for (const change of ['direction', 'occupied']) {
      const fragment = remapFragment(copied, 0, 0, fragmentIds())!,
        design: Blueprint = { parts: [], links: [] };
      if (change === 'occupied') fragment.links[1].type = 'hoistLeft';
      else [fragment.links[0].from, fragment.links[0].to] = [fragment.links[0].to, fragment.links[0].from];
      expect(applyInsertFragment(design, -1, { t: 'insert-fragment', fragment })).toBe(false);
      expect(design).toEqual({ parts: [], links: [] });
    }
  });

  it('undoes and redoes the lone saved right port after Worker journal reconstruction', async () => {
    const design = hoist(),
      { session, storage } = await historyRoom(design);
    const copied = extractFragment(design, ['hoist', 'right'])!.fragment;
    const fragment = remapFragment(copied, 24, 24, fragmentIds())!;
    expect(await historyDo(session, { t: 'insert-fragment', fragment })).toMatchObject({ t: 'edit-ack' });
    const after = structuredClone(session.record.design);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    const recovered = await historyRestart(storage);
    expect(await historyRedo(recovered)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design).toStrictEqual(after);
    expect(recovered.record.design.links.at(-1)).toMatchObject({ type: 'hoistRight', length: 172 });
  });
});
