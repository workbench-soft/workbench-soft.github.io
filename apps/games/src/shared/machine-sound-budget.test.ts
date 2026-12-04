import { describe, expect, it } from 'vitest';
import { fitSoundFrame } from './machine-sound-budget.ts';
import type { MachineSoundFrame } from './machine-sound-types.ts';

const bytes = (audio: MachineSoundFrame) => new TextEncoder().encode(JSON.stringify({ audio })).byteLength - 1;
function fullFrame(): MachineSoundFrame {
  return {
    impacts: Array.from({ length: 3 }, (_, i) => ({ id: String(i).padEnd(48, 'x'), material: 'metal', level: 1 })),
    loops: Array.from({ length: 4 }, (_, i) => ({ id: String(i).padEnd(48, 'x'), kind: 'motor', speed: 1 })),
  };
}

describe('Optional audio within the frame cadence budget', () => {
  it('retains all audio at the exact byte boundary', () => {
    const source = fullFrame();
    expect(fitSoundFrame(source, bytes(source))).toEqual(source);
    expect(fitSoundFrame(source, bytes(source) - 1)?.impacts).toEqual(source.impacts.slice(0, 2));
  });

  it('drops low-priority impacts before continuous devices without changing the source', () => {
    const source = fullFrame();
    const loopsOnly = { impacts: [], loops: source.loops };
    expect(fitSoundFrame(source, bytes(loopsOnly))).toEqual(loopsOnly);
    const fewerLoops = { impacts: [], loops: source.loops.slice(0, 3) };
    expect(fitSoundFrame(source, bytes(fewerLoops))).toEqual(fewerLoops);
    expect(source.impacts).toHaveLength(3);
    expect(source.loops).toHaveLength(4);
  });

  it('sends explicit silence when it fits and omits optional audio when even that cannot fit', () => {
    const silence = { impacts: [], loops: [] };
    expect(fitSoundFrame(fullFrame(), bytes(silence))).toEqual(silence);
    expect(fitSoundFrame(fullFrame(), bytes(silence) - 1)).toBeUndefined();
    expect(fitSoundFrame(fullFrame(), -1)).toBeUndefined();
  });
});
