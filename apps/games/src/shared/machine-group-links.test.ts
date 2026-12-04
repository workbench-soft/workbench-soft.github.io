import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { duplicateGroup, groupLinkIds } from './machine-group-fixture.ts';
import { GROUP_CONNECTION_CASES } from './machine-group-link-fixture.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { historyPatch } from './machine-history-patch.ts';
import { applyHistoryPatch } from './machine-history-apply.ts';

describe('Group connection semantics and history', () => {
  it.each(GROUP_CONNECTION_CASES)(
    'copies and reverses %s with its original type, ports and rest length',
    (_name, fixture) => {
      const design = structuredClone(fixture);
      expect(mechanicalRunIssue(design, -1)).toBeUndefined();
      expect(applyEdit(design, -1, duplicateGroup(design.parts), groupLinkIds())).toBe(true);
      expect(design.links.slice(fixture.links.length)).toEqual(
        fixture.links.map((link, i) => ({
          ...link,
          id: 'copy-link-' + i,
          from: 'copy-' + link.from,
          to: 'copy-' + link.to,
        })),
      );
      const patch = historyPatch(fixture, design);
      const undo = applyHistoryPatch(design, -1, patch, true);
      expect(undo).toEqual({ design: fixture });
      expect(applyHistoryPatch(undo.design!, -1, patch, false)).toEqual({ design });
    },
  );

  it('rejects a copy with only one hoist side rather than changing its connection type', () => {
    const design = structuredClone(GROUP_CONNECTION_CASES.at(-1)![1]);
    const before = structuredClone(design);
    expect(applyEdit(design, -1, duplicateGroup(design.parts.slice(0, 2)), groupLinkIds())).toBe(false);
    expect(design).toEqual(before);
  });

  it('preserves explicit register feedback without allowing a new combinational loop', () => {
    const design = {
      parts: [
        { id: 'register', kind: 'tickRegister' as const, x: 100, y: 100, a: 0 },
        { id: 'invert', kind: 'notGate' as const, x: 200, y: 100, a: 0 },
      ],
      links: [
        { id: 'out', type: 'wire' as const, from: 'register', to: 'invert', length: 0 },
        { id: 'in', type: 'wire' as const, from: 'invert', to: 'register', length: 0 },
      ],
    };
    expect(applyEdit(structuredClone(design), -1, duplicateGroup(design.parts), groupLinkIds())).toBe(true);
    const invalid = structuredClone(design);
    invalid.parts[0].kind = 'notGate';
    expect(applyEdit(invalid, -1, duplicateGroup(invalid.parts), groupLinkIds())).toBe(false);
  });
});
