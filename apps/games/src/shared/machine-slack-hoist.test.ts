import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { geometryError } from './machine-geometry-validation.ts';
import { PARTS } from './machine-catalog.ts';
import { hoistSag } from '../kinetic/hoist-sag.ts';

function rig(kind: 'slackLiftingBlock' | 'slackRatioLift' | 'liftingBlock') {
  const design: Blueprint = {
    parts: [
      part('hoist', kind, 480, 100),
      part('weight', 'weight', 432, 275),
      part('ledge', 'shortBeam', 528, 305),
      part('ball', 'ball', 528, 275),
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to: 'weight' }, () => 'left')).toBe(true);
  expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to: 'ball' }, () => 'right')).toBe(true);
  return { design, live: bodies(design) };
}

describe('W03 slack pulley blocks', () => {
  it('lets the weight fall through the slack while the ball stays on its ledge', () => {
    for (const kind of ['slackLiftingBlock', 'slackRatioLift'] as const) {
      const { design, live } = rig(kind);
      let tick = 0;
      while (live[1].y < 275 + PARTS[kind].hoistSlack * 0.6) {
        step(live, design.links);
        expect(live[3].y).toBeCloseTo(275, 0);
        expect(++tick).toBeLessThan(60);
      }
      const current = new Map(live.map((b) => [b.id, b]));
      expect(hoistSag(live[0], design.links, current)).toBeGreaterThan(0);
    }
  });

  it('then lifts the ball at the block ratio once the rope is taut', () => {
    for (const [kind, ratio] of [
      ['slackLiftingBlock', 1],
      ['slackRatioLift', 2],
    ] as const) {
      const { design, live } = rig(kind);
      // Stop before the ball reaches the block: a jammed load stretches any pulley.
      for (let tick = 0; tick < 45; tick++) step(live, design.links);
      expect(live[3].y).toBeLessThan(260);
      const slack = PARTS[kind].hoistSlack;
      // Weight travel = slack + ratio * ball lift, within solver tolerance.
      expect(Math.abs(live[1].y - 275 - ratio * (275 - live[3].y) - slack)).toBeLessThan(6);
    }
  });

  it('keeps the taut legacy block lifting immediately', () => {
    const { design, live } = rig('liftingBlock');
    for (let tick = 0; tick < 20; tick++) step(live, design.links);
    expect(live[3].y).toBeLessThan(274);
  });

  it('validates slack against fixed hoists with a ratio', () => {
    expect(geometryError(PARTS.slackLiftingBlock)).toBeUndefined();
    expect(geometryError({ ...PARTS.slackRatioLift, hoistSlack: 0 })).toBe('hoist slack');
    expect(geometryError({ ...PARTS.slackLiftingBlock, hoistSlack: 500 })).toBe('hoist slack');
    expect(geometryError({ ...PARTS.ratioLift, hoistRatio: 1 })).toBe('hoist ratio');
  });
});
