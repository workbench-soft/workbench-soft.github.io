import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { WORLD, type Blueprint } from './machine.ts';
import { arrange, ARRANGE_OPERATIONS, arrangementParts, spreadFragment } from './machine-arrange-fixture.ts';
import { fragmentDesign } from './machine-fragment-fixture.ts';
import { GROUP_CONNECTION_CASES } from './machine-group-link-fixture.ts';

describe('Atomic arrangement admission', () => {
  it.each(ARRANGE_OPERATIONS)('applies $t without changing links, settings or unrelated parts', (operation) => {
    const design = spreadFragment();
    const before = structuredClone(design);
    const outside = design.parts.at(-1),
      links = design.links;
    expect(applyEdit(design, -1, arrange(design.parts.slice(0, -1), operation))).toBe(true);
    expect(design.parts.at(-1)).toBe(outside);
    expect(design.links).toBe(links);
    expect(design.links).toEqual(before.links);
    expect(design.parts.find((part) => part.id === 'clutch')?.clutchTorque).toBe(7.5);
    expect(design.parts.find((part) => part.id === 'source')?.switchOn).toBe(true);
    expect(design.parts.map((part) => part.id)).toEqual(before.parts.map((part) => part.id));
  });
  it.each(GROUP_CONNECTION_CASES)('preserves %s byte-for-byte during rigid rotation', (_name, input) => {
    const design = structuredClone(input),
      links = structuredClone(input.links);
    expect(applyEdit(design, -1, arrange(design.parts, { t: 'rotate', angle: 0.4 }))).toBe(true);
    expect(design.links).toEqual(links);
  });
  it('rejects any stale, missing, locked, changed-setting or out-of-world member without partial mutation', () => {
    const changes = [
      (d: Blueprint) => {
        d.parts[1].x++;
      },
      (d: Blueprint) => {
        d.parts.pop();
      },
      (d: Blueprint) => {
        d.parts[0].switchOn = false;
      },
    ];
    for (const change of changes) {
      const design = fragmentDesign(),
        command = arrange(design.parts, { t: 'rotate', angle: 1 });
      change(design);
      const before = structuredClone(design),
        parts = design.parts,
        links = design.links;
      expect(applyEdit(design, -1, command)).toBe(false);
      expect(design).toEqual(before);
      expect(design.parts).toBe(parts);
      expect(design.links).toBe(links);
    }
    const design = { parts: arrangementParts(), links: [] };
    design.parts[0].id = 'challenge-locked';
    expect(applyEdit(design, -1, arrange(design.parts, { t: 'rotate', angle: 1 }))).toBe(false);
    design.parts[0].id = 'a';
    design.parts[0].x = WORLD;
    design.parts[1].x = WORLD;
    design.parts[2].x = WORLD;
    const before = structuredClone(design);
    expect(applyEdit(design, -1, arrange(design.parts, { t: 'rotate', angle: 1 }))).toBe(false);
    expect(design).toEqual(before);
    expect(applyEdit(design, -1, arrange(design.parts, { t: 'rotate', angle: 0 }))).toBe(false);
  });
});
