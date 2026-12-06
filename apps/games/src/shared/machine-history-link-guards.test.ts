import { afterEach, describe, expect, it, vi } from 'vitest';
import * as levels from './machine-levels.ts';
import { applyHistoryPatch } from './machine-history-apply.ts';
import { historyPatch } from './machine-history-patch.ts';
import { GROUP_CONNECTION_CASES } from './machine-group-link-fixture.ts';
import { part } from './machine-puzzle-builder.ts';
import type { Blueprint } from './machine.ts';

afterEach(() => vi.restoreAllMocks());
const fixture = (name: string) => structuredClone(GROUP_CONNECTION_CASES.find(([label]) => label === name)![1]);
const empty = (before: Blueprint): Blueprint => ({ parts: before.parts, links: [] });
function restore(before: Blueprint, current = empty(before), level = -1) {
  const original = structuredClone(current);
  const result = applyHistoryPatch(current, level, historyPatch(before, empty(before)), true);
  expect(current).toEqual(original);
  return result;
}

describe('Saved mechanical link restoration guards', () => {
  it('rejects incompatible saved spring and weld endpoints and directed hoist reversal', () => {
    const spring = fixture('legacy anchor spring');
    spring.parts[0].kind = 'rackRail';
    const weld = fixture('reversed weld');
    weld.parts[0].kind = 'ball';
    const hoist = fixture('rotated hoist right first');
    [hoist.links[0].from, hoist.links[0].to] = [hoist.links[0].to, hoist.links[0].from];
    for (const invalid of [spring, weld, hoist]) expect(restore(invalid)).toEqual({ reason: 'limits' });
  });

  it('rejects saved invalid lengths, named ports and hoist-side geometry', () => {
    const spring = fixture('legacy anchor spring');
    spring.links[0].length = -1;
    const weld = fixture('reversed weld');
    weld.parts[1].x += 200;
    const length = fixture('rotated hoist right first');
    length.links[0].length += 2;
    const side = fixture('hoist');
    side.links[0].type = 'hoistRight';
    const port = fixture('spring rest length');
    port.links[0].targetPort = 'reset';
    for (const invalid of [spring, weld, length, side, port]) expect(restore(invalid)).toEqual({ reason: 'limits' });
  });

  it.each(['spring rest length', 'weld', 'rotated hoist right first'])(
    'retains %s port occupancy when a peer occupies the freed endpoint',
    (name) => {
      const before = fixture(name),
        current = empty(before);
      const old = before.links[0],
        load = before.parts.find((p) => p.id === old.to)!;
      current.parts = [...current.parts, part('peer-load', 'ball', load.x, load.y)];
      current.links = [{ ...old, id: 'peer-connection', to: 'peer-load' }];
      expect(restore(before, current)).toEqual({ reason: 'limits' });
    },
  );

  it.each([
    ['spring rest length', 'springs'],
    ['weld', 'welds'],
    ['rotated hoist right first', 'ropes'],
  ] as const)('retains the current %s mission budget', (name, budget) => {
    const before = fixture(name);
    vi.spyOn(levels, 'getLevel').mockReturnValue({ ...levels.LEVELS[0], [budget]: 0 });
    expect(restore(before, empty(before), 0)).toEqual({ reason: 'limits' });
  });
});
