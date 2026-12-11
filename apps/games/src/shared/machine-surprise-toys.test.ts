import { describe, expect, it } from 'vitest';
import { hasState } from './machine-part-state.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { at, find, floor, link, run } from './machine-surprise-test-kit.ts';

describe('W18 G11 delay box, wind-up toy and kettle', () => {
  it('opens the delay box after three turns and throws the ball up', () => {
    const parts = [
      at('drive', 'pulleyDrive', 250, 400),
      at('shelf', 'shortBeam', 420, 388),
      at('ball', 'ball', 420, 360),
      at('box', 'delayBox', 420, 432),
    ];
    const links = [link('drive', 'box', 'belt')];
    expect(find(run(parts, 200, links), 'ball').y).toBeGreaterThan(350);
    expect(find(run(parts, 420, links), 'ball').vy).not.toBe(0);
    expect(hasState(run(parts, 420, links), 'box', 'on')).toBe(true);
  });

  it('drives the wind-up toy for five seconds, either way', () => {
    const items = run([floor, at('toy', 'windupToy', 400, 444)], 200);
    expect(find(items, 'toy').x).toBeGreaterThan(500);
    const wide = [floor, at('left', 'longBeam', 160, 470), at('right', 'longBeam', 640, 470)];
    const stopped = run([...wide, at('toy', 'windupToy', 200, 444)], 420);
    expect(Math.abs(find(stopped, 'toy').vx)).toBeLessThan(5);
    expect(find(run([floor, at('toy', 'windupToy', 400, 444, { flip: true })], 120), 'toy').x).toBeLessThan(330);
  });

  it('whistles HIGH only after two seconds over a flame', () => {
    const parts = [at('candle', 'candle', 250, 430), at('kettle', 'kettle', 250, 375)];
    expect(hasSignal(run(parts, 60), 'kettle')).toBe(false);
    expect(hasSignal(run(parts, 160), 'kettle')).toBe(true);
    expect(hasSignal(run([parts[1]], 160), 'kettle')).toBe(false);
  });
});
