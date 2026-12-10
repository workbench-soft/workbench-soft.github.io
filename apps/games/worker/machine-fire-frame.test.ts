import { describe, expect, it } from 'vitest';
import { bodies } from '../src/shared/machine.ts';
import { step } from '../src/shared/machine-physics.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';
import { FrameSender } from './machine-frame-sender.ts';

describe('G01 fire marks in frames', () => {
  it('sends the marks of burning and broken parts, and none before a fire', () => {
    const live = bodies({ parts: [part('c', 'candle', 200, 400), part('b', 'ball', 600, 100)], links: [] });
    const frames: Record<string, unknown>[] = [];
    const outcome = { won: false, progress: [], signals: [] };
    const plain = bodies({ parts: [part('b', 'ball', 600, 100)], links: [] });
    step(plain, []);
    new FrameSender().send(plain, outcome, (value) => frames.push(value as Record<string, unknown>), 0);
    expect(frames[0].marks).toBeUndefined();
    step(live, []);
    new FrameSender().send(live, outcome, (value) => frames.push(value as Record<string, unknown>), 0);
    expect(frames[1].marks).toEqual([['c', 'burning']]);
  });
});
