import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { advanceRun, replayRun } from './machine-replay.ts';
import { drainImpact } from './machine-impacts.ts';
import { machineSoundFrame } from './machine-sound-frame.ts';

function drop(kind: 'steel' | 'rubber'): Blueprint {
  return { parts: [part('payload', kind, 480, 100), part('floor', 'beam', 480, 300)], links: [] };
}

describe('Sound after checkpoint reconstruction', () => {
  it('discards old material and scalar collisions without changing reconstructed physics', () => {
    const design = drop('steel');
    const live = bodies(design);
    for (let tick = 0; tick < 180; tick++) advanceRun(live, design, -1);
    expect(drainImpact(live)).toBeGreaterThan(0);
    expect(machineSoundFrame(live).impacts).toHaveLength(1);
    const restored = replayRun(design, -1, 180);
    expect(restored).toEqual(live);
    expect(drainImpact(restored)).toBe(0);
    expect(machineSoundFrame(restored).impacts).toEqual([]);
    for (let tick = 0; tick < 4; tick++) advanceRun(restored, design, -1);
    expect(machineSoundFrame(restored).impacts).toEqual([]);
  });

  it('keeps current device state and still reports new contacts after recovery', () => {
    const design = drop('rubber');
    design.parts.push(part('motor', 'wheel', 200, 100));
    const restored = replayRun(design, -1, 60);
    const frame = machineSoundFrame(restored);
    expect(frame.impacts).toEqual([]);
    expect(frame.loops).toEqual([{ id: 'motor', kind: 'motor', speed: 0.4 }]);
    for (let tick = 0; tick < 120; tick++) advanceRun(restored, design, -1);
    expect(machineSoundFrame(restored).impacts).toEqual([
      expect.objectContaining({ id: 'payload', material: 'rubber' }),
    ]);
  });
});
