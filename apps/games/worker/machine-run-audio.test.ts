import { afterEach, describe, expect, it, vi } from 'vitest';
import { RunFrames } from './machine-run-frames.ts';
import { bodies } from '../src/shared/machine.ts';
import { step } from '../src/shared/machine-physics.ts';
import { drainSoundImpacts, recordSoundImpact } from '../src/shared/machine-sound-impacts.ts';
import { runId } from './machine-run-control-fixture.ts';

const outcome = { won: false, progress: [], signals: [] };
const identity = { runId: runId(9), tick: 0, controlRev: 1, elapsedMs: 0 };
afterEach(() => vi.useRealTimers());
describe('Committed paused-run audio', () => {
  it('delivers the committed contact once and does not replay it on Resume', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const live = bodies({
      parts: [
        { id: 'ball', kind: 'steel', x: 480, y: 100, a: 0 },
        { id: 'beam', kind: 'beam', x: 480, y: 300, a: 0 },
      ],
      links: [],
    });
    const frames = new RunFrames(),
      send = vi.fn<(value: unknown) => void>();
    frames.send(live, outcome, identity, send);
    for (let i = 0; i < 90; i++) step(live, []);
    frames.paused(live, outcome, { ...identity, tick: 90 }, send);
    expect(drainSoundImpacts(live)).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({
        audio: {
          impacts: [expect.objectContaining({ id: 'ball', material: 'metal' })],
          loops: [],
        },
      }),
    );
    frames.send(live, outcome, identity, send);
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ audio: { impacts: [], loops: [] } }));
  });
  it('captures committed device state instead of sampling a later uncommitted Step at send time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const live = bodies({ parts: [{ id: 'motor', kind: 'wheel', x: 100, y: 100, a: 0 }], links: [] });
    const frames = new RunFrames(),
      send = vi.fn<(value: unknown) => void>();
    frames.send(live, outcome, identity, send);
    live[0].spin = 3;
    frames.paused(live, outcome, { ...identity, tick: 1 }, send);
    live[0].spin = 6;
    recordSoundImpact(live, { id: 'motor', material: 'metal', level: 1 });
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({
        audio: {
          impacts: [],
          loops: [{ id: 'motor', kind: 'motor', speed: 0.5 }],
        },
      }),
    );
    expect(drainSoundImpacts(live)).toEqual([{ id: 'motor', material: 'metal', level: 1 }]);
  });
});
