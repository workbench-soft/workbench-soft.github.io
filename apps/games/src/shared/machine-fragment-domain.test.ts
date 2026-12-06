import { describe, expect, it } from 'vitest';
import type { Blueprint, Part } from './machine.ts';
import { applyInsertFragment } from './machine-fragment-apply.ts';
import { fragmentDesign, fragmentId, fragmentInsert } from './machine-fragment-fixture.ts';
import { translationParts } from '../../worker/machine-translate-fixture.ts';

const part = (n: number, kind: Part['kind'] = 'ball'): Part => ({
  id: fragmentId(n),
  kind,
  x: 100 + n * 10,
  y: 200,
  a: 0,
});
const insert = (design: Blueprint, fragment: Blueprint, level = -1) =>
  applyInsertFragment(design, level, { t: 'insert-fragment', fragment });

describe('Complete fragment domain admission', () => {
  it('rejects cumulative part counts and mission quantities without admitting the first valid member', () => {
    const full = { parts: translationParts(239), links: [] },
      before = structuredClone(full);
    expect(insert(full, { parts: [part(1), part(2)], links: [] })).toBe(false);
    expect(full).toStrictEqual(before);
    const empty: Blueprint = { parts: [], links: [] };
    expect(insert(empty, { parts: [part(1, 'hamster'), part(2, 'hamster')], links: [] }, -2)).toBe(false);
    expect(empty).toStrictEqual({ parts: [], links: [] });
    expect(insert(empty, { parts: [{ ...part(1, 'lightFrictionClutch'), clutchTorque: 8 }], links: [] }, 0)).toBe(
      false,
    );
  });

  it('counts existing links against global and per-mission link budgets', () => {
    const command = fragmentInsert(),
      design = fragmentDesign();
    design.links = Array.from({ length: 240 }, (_, i) => ({ ...design.links[3], id: 'existing-' + i }));
    const before = structuredClone(design);
    expect(applyInsertFragment(design, -1, command)).toBe(false);
    expect(design).toStrictEqual(before);
    const mission: Blueprint = {
      parts: [
        { ...part(1, 'sensor'), id: 'challenge-sensor' },
        { ...part(2, 'switchedBelt'), id: 'challenge-belt' },
      ],
      links: [{ id: 'used', type: 'wire', from: 'challenge-sensor', to: 'challenge-belt', length: 0 }],
    };
    const saved = structuredClone(mission),
      parts = [part(3, 'sensor'), part(4, 'switchedBelt')];
    expect(
      insert(
        mission,
        { parts, links: [{ id: fragmentId(5), type: 'wire', from: parts[0].id, to: parts[1].id, length: 0 }] },
        -15,
      ),
    ).toBe(false);
    expect(mission).toStrictEqual(saved);
  });

  it('rejects invalid endpoints, direction, ports, duplicate inputs and combinational cycles atomically', () => {
    const valid = fragmentInsert();
    const invalid = [
      (c: typeof valid) => {
        c.fragment.links[0].type = 'belt';
      },
      (c: typeof valid) => {
        const l = c.fragment.links[0];
        [l.from, l.to] = [l.to, l.from];
      },
      (c: typeof valid) => {
        c.fragment.links[1].targetPort = 'set';
      },
      (c: typeof valid) => {
        c.fragment.links.push({ ...c.fragment.links[0], id: fragmentId(9000) });
      },
    ];
    for (const mutate of invalid) {
      const command = structuredClone(valid),
        design = fragmentDesign(),
        before = structuredClone(design);
      mutate(command);
      expect(applyInsertFragment(design, -1, command)).toBe(false);
      expect(design).toStrictEqual(before);
    }
    const parts = [part(1, 'notGate'), part(2, 'notGate'), part(3, 'notGate')];
    const links = parts.map((p, i) => ({
      id: fragmentId(10 + i),
      type: 'wire' as const,
      from: p.id,
      to: parts[(i + 1) % parts.length].id,
      length: 0,
    }));
    const empty: Blueprint = { parts: [], links: [] };
    expect(insert(empty, { parts, links })).toBe(false);
    expect(empty).toEqual({ parts: [], links: [] });
  });
});
