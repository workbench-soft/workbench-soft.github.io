import { describe, expect, it } from 'vitest';
import { readSoundFrame } from './sound-frame.ts';

describe('Optional audio frame compatibility', () => {
  it('allows old frames and rejects malformed observations without touching physics', () => {
    for (const frame of [undefined, null, 3, {}, { impacts: {}, loops: [] }])
      expect(readSoundFrame(frame)).toBeUndefined();
  });

  it('bounds server observations and rejects unknown timbres or invalid values', () => {
    const impact = { id: 'ball-1', material: 'wood', level: 0.5 };
    const loop = { id: 'motor-1', kind: 'motor', speed: 0.4 };
    expect(
      readSoundFrame({
        impacts: Array.from({ length: 20 }, () => ({ ...impact })),
        loops: Array.from({ length: 20 }, () => ({ ...loop })),
      }),
    ).toEqual({
      impacts: Array.from({ length: 3 }, () => ({ ...impact })),
      loops: Array.from({ length: 4 }, () => ({ ...loop })),
    });
    expect(
      readSoundFrame({
        impacts: [null, { ...impact, material: 'script' }, { ...impact, level: NaN }],
        loops: [null, { ...loop, speed: Infinity }, { ...loop, id: 'x'.repeat(49) }, { ...loop, kind: 'script' }],
      }),
    ).toEqual({ impacts: [], loops: [] });
  });
});
