import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdit } from '../machine-commands.ts';
import { hasInvalidHoist } from '../machine-hoist-rules.ts';
import { bodies, PARTS, type Blueprint, type Kind } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { hoistsFixture } from './spatial-hoists-fixture.ts';
import { at, bothWorlds, intoDepth } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

/** A weight on the left port and a ball on the right one, which may stand on a ledge. */
function rig(kind: Kind, ledge: boolean): Blueprint {
  const parts = [at('hoist', kind, 480, 100), at('weight', 'weight', 432, 275), at('ball', 'ball', 528, 275)];
  const design: Blueprint = { parts: ledge ? [...parts, at('ledge', 'shortBeam', 528, 305)] : parts, links: [] };
  for (const to of ['weight', 'ball'])
    expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to }, () => to + '-strand')).toBe(true);
  return design;
}

describe('hoists in depth', () => {
  it.each([
    ['liftingBlock', false, 25],
    ['ratioLift', false, 30],
    ['tripleLift', false, 25],
    ['slackLiftingBlock', true, 25],
    ['slackLiftingBlock', true, 45],
    ['slackRatioLift', true, 45],
  ] as const)('moves the loads of %s like in 2D (ledge: %s, tick %s)', (kind, ledge, ticks) => {
    const design = rig(kind, ledge);
    const deep = intoDepth(design);
    expect(spatialDesignIssue(deep)).toBeUndefined();
    expect(hasInvalidHoist(deep.parts, deep.links)).toBe(false);
    const both = bothWorlds(design, ticks);
    for (const id of ['weight', 'ball']) {
      const { flat, deep: turned } = both(id);
      expect(Math.hypot(turned.along - flat.along, turned.y - flat.y)).toBeLessThan(6);
    }
  });

  it.each(['liftingBlock', 'ratioLift', 'tripleLift', 'slackRatioLift'] as const)(
    'holds the weight of %s once the ball meets the block',
    (kind) => {
      const { parts, links } = intoDepth(rig(kind, true));
      const live = bodies({ space: 'spatial', parts, links });
      const [, weight, ball] = live;
      const { hoistRatio: ratio = 1, hoistSlack = 0 } = PARTS[kind];
      let peak = 0;
      for (let tick = 0; tick < 300; tick++) {
        stepSpatial(live, links);
        const left = Math.hypot(weight!.y - 100, weight!.z! - 432);
        const right = Math.hypot(ball!.y - 100, ball!.z! - 528);
        peak = Math.max(peak, left + ratio * right - 175 * (1 + ratio) - hoistSlack);
      }
      expect(ball!.y).toBeLessThan(145);
      expect(peak).toBeLessThan(6);
      expect(Math.abs(weight!.vy)).toBeLessThan(2);
    },
  );

  it('keeps a balanced pair still', () => {
    const { parts, links } = hoistsFixture;
    const even = parts.slice(0, 3).map((part) => (part.id === 'heavy' ? { ...part, kind: 'ball' as const } : part));
    const live = bodies({ space: 'spatial', parts: even, links: links.slice(0, 2) });
    for (let tick = 0; tick < 300; tick++) stepSpatial(live, links.slice(0, 2));
    for (const load of live.slice(1)) expect(Math.abs(load.y - 300)).toBeLessThan(2);
  });
});
