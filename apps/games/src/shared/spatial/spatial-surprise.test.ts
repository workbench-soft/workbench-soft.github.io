import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { bodies, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, intoDepth, wire } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

/** Runs a flat scene turned a quarter into depth. */
function deep(parts: Part[], ticks: number, links: Link[] = []) {
  const design = intoDepth({ parts, links });
  expect(spatialDesignIssue(design)).toBeUndefined();
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, links);
  return live;
}
const find = (live: Body[], id: string) => live.find((part) => part.id === id) as Body & { z: number };
const belt = (from: string, to: string): Link => ({ id: from + to, from, to, type: 'belt', length: 0 });
const floor = at('floor', 'longBeam', 400, 470);

const popped = (kind: Part['kind'], y: number) =>
  hasState(deep([at('balloon', 'balloon', 400, 300), at('other', kind, 400, y)], 60), 'balloon', 'popped');

describe('G11 surprises in depth', () => {
  it('pops a balloon on a needle or a spinning pulley, not on a still one', () => {
    expect([popped('needle', 240), popped('pulleyDrive', 230), popped('pulleySmall', 230)]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('cuts a rope on HIGH and drops its load', () => {
    const parts = [
      at('anchor', 'ropeAnchor', 400, 100),
      at('ball', 'ball', 400, 220),
      at('scissors', 'scissors', 400, 160),
      at('switch', 'manualSwitch', 250, 100, 0, { switchOn: true }),
    ];
    const rope: Link = { id: 'rope', from: 'anchor', to: 'ball', type: 'rope', length: 120 };
    const cut = deep(parts, 40, [rope, wire('switch', 'scissors')]);
    expect([hasState(cut, 'ball', 'cut'), find(cut, 'ball').y > 260]).toEqual([true, true]);
    expect(find(deep(parts, 40, [rope]), 'ball').y).toBeLessThan(225);
  });

  it('springs the jack-in-the-box after half a belt turn and breaks the vase', () => {
    const parts = [
      floor,
      at('drive', 'pulleyDrive', 250, 400),
      at('jack', 'jackBox', 390, 430),
      at('vase', 'vase', 460, 433),
    ];
    expect(hasState(deep(parts, 30, [belt('drive', 'jack')]), 'vase', 'broken')).toBe(false);
    expect(hasState(deep(parts, 120, [belt('drive', 'jack')]), 'vase', 'broken')).toBe(true);
    expect(hasState(deep(parts, 120), 'vase', 'broken')).toBe(false);
  });

  it('opens the delay box after three turns and throws the ball up', () => {
    const parts = [
      at('drive', 'pulleyDrive', 250, 400),
      at('shelf', 'shortBeam', 420, 388),
      at('ball', 'ball', 420, 360),
      at('box', 'delayBox', 420, 432),
    ];
    expect(find(deep(parts, 200, [belt('drive', 'box')]), 'ball').y).toBeGreaterThan(350);
    const live = deep(parts, 420, [belt('drive', 'box')]);
    expect([hasState(live, 'box', 'on'), hasState(live, 'ball', 'hit')]).toEqual([true, true]);
  });

  it('drives the wind-up toy into depth and back when it is mirrored', () => {
    expect(find(deep([floor, at('toy', 'windupToy', 400, 444)], 100), 'toy').z).toBeGreaterThan(500);
    expect(find(deep([floor, at('toy', 'windupToy', 400, 444, 0, { flip: true })], 100), 'toy').z).toBeLessThan(330);
  });

  it('whistles HIGH after two seconds over a flame and steams a ball away', () => {
    const parts = [
      at('candle', 'candle', 150, 400),
      at('kettle', 'kettle', 150, 350),
      at('shelf', 'shortBeam', 300, 380),
      at('ball', 'steel', 290, 355),
    ];
    expect(hasSignal(deep(parts, 60), 'kettle')).toBe(false);
    const hot = deep(parts, 200);
    expect([hasSignal(hot, 'kettle'), find(hot, 'ball').z > 340]).toEqual([true, true]);
    expect(hasSignal(deep(parts.slice(1), 200), 'kettle')).toBe(false);
  });
});
