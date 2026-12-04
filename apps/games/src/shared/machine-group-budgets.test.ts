import { afterEach, describe, expect, it, vi } from 'vitest';
import * as levels from './machine-levels.ts';
import { applyEdit } from './machine-commands.ts';
import { planGroupAction } from './machine-group-actions.ts';
import { duplicateGroup, groupLinkIds } from './machine-group-fixture.ts';
import { GROUP_CONNECTION_CASES } from './machine-group-link-fixture.ts';
import { part } from './machine-puzzle-builder.ts';
import { LIMIT, type Blueprint } from './machine.ts';

afterEach(() => vi.restoreAllMocks());

describe('Whole-selection duplication budgets', () => {
  it('admits exactly 240 parts and rejects an over-capacity copy without keeping an admitted prefix', () => {
    for (const count of [120, 121]) {
      const design: Blueprint = {
        parts: Array.from({ length: count }, (_, i) => part('p' + i, 'ball', i, 100)),
        links: [],
      };
      const before = structuredClone(design);
      expect(applyEdit(design, -1, duplicateGroup(design.parts))).toBe(count === 120);
      expect(design.parts).toHaveLength(count === 120 ? LIMIT : count);
      expect(design.parts.slice(0, count)).toEqual(before.parts);
      expect(design.links).toEqual(before.links);
    }
  });

  it('rejects exhausted mission inventory and sandbox-only instance settings', () => {
    const design: Blueprint = { parts: [part('hamster', 'hamster', 400, 300)], links: [] };
    expect(applyEdit(design, -2, duplicateGroup(design.parts))).toBe(false);
    expect(design.parts).toHaveLength(1);
    const settings: Blueprint = { parts: [{ ...part('motor', 'gearDrive', 400, 300), driveSpeed: 4 }], links: [] };
    expect(applyEdit(settings, 0, duplicateGroup(settings.parts))).toBe(false);
    expect(settings.parts).toHaveLength(1);
  });

  it.each([
    ['named wire', 'wires'],
    ['spring rest length', 'springs'],
    ['gear', 'transmissions'],
    ['weld', 'welds'],
    ['air hose', 'hoses'],
    ['slack rope', 'ropes'],
  ] as const)('counts existing and copied %s connections against the mission budget', (name, key) => {
    const design = structuredClone(GROUP_CONNECTION_CASES.find(([label]) => label === name)![1]);
    const policy = { ...levels.LEVELS[0], budget: LIMIT, [key]: 1 };
    vi.spyOn(levels, 'getLevel').mockReturnValue(policy);
    const before = structuredClone(design);
    const edit = duplicateGroup(design.parts);
    expect(planGroupAction(design, 0, edit, groupLinkIds()).reason).toContain('budget');
    expect(applyEdit(design, 0, edit, groupLinkIds())).toBe(false);
    expect(design).toEqual(before);
  });

  it('does not exceed the global connection limit even when part and type budgets fit', () => {
    const parts = Array.from({ length: 24 }, (_, i) => part('p' + i, 'ball', i * 10, 100));
    const links: Blueprint['links'] = [];
    for (let i = 0; i < parts.length; i++)
      for (let j = i + 1; j < parts.length; j++)
        if (links.length < LIMIT)
          links.push({ id: 'l' + links.length, from: parts[i].id, to: parts[j].id, length: 100 });
    const design = { parts, links },
      before = structuredClone(design);
    expect(applyEdit(design, -1, duplicateGroup(parts.slice(0, 2)), groupLinkIds())).toBe(false);
    expect(design).toEqual(before);
  });
});
