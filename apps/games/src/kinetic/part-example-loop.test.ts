import { describe, expect, it } from 'vitest';
import { EXAMPLE_CYCLE_TICKS, EXAMPLE_TICKS, partExampleLoop } from './part-example-loop.ts';

describe('part example loop', () => {
  it('advances physics, holds the result and repeats from the same start', () => {
    const loop = partExampleLoop('cushion');
    const start = loop.at(0);
    const moving = loop.at(30);
    expect(moving).not.toEqual(start);
    const last = loop.at(EXAMPLE_TICKS);
    expect(loop.at(EXAMPLE_CYCLE_TICKS - 1)).toBe(last);
    expect(loop.at(EXAMPLE_CYCLE_TICKS)).toBe(start);
    expect(loop.at(EXAMPLE_CYCLE_TICKS + 30)).toBe(moving);
    expect(loop.at(2 * EXAMPLE_CYCLE_TICKS)).toBe(start);
    expect(loop.viewBox.split(' ').map(Number).every(Number.isFinite)).toBe(true);
  });
});
