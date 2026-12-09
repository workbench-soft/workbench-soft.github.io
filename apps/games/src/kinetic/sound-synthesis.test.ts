import { describe, expect, it } from 'vitest';
import { effectTones, impactTone, loopTone } from './sound-synthesis.ts';
import type { MachineSoundImpact, MachineSoundLoop } from '../shared/machine-sound-types.ts';

describe('Original workshop timbres', () => {
  it('distinguishes material impulses and clamps excess strength', () => {
    const materials: MachineSoundImpact['material'][] = [
      'wood',
      'metal',
      'rubber',
      'glass',
      'soft',
      'bell',
      'gong',
      'squeak',
    ];
    const tones = materials.map((material) => impactTone({ id: 'hit', material, level: 1 })!);
    expect(new Set(tones.map((tone) => tone.frequency)).size).toBe(materials.length);
    expect(tones.every((tone) => tone.gain <= 0.22 && tone.duration! <= 0.27)).toBe(true);
    expect(impactTone({ id: 'hit', material: 'metal', level: 100 })?.gain).toBe(0.22);
    for (const level of [0, -1, NaN, Infinity])
      expect(impactTone({ id: 'hit', material: 'metal', level })).toBeUndefined();
    expect(impactTone({ id: 'hit', material: '__proto__' as 'metal', level: 1 })).toBeUndefined();
  });

  it('uses bounded speed-driven devices and rejects stopped or unknown profiles', () => {
    const kinds: MachineSoundLoop['kind'][] = ['motor', 'fan', 'hamster', 'belt', 'wheel'];
    for (const kind of kinds) {
      const slow = loopTone({ id: 'device', kind, speed: 0.1 })!;
      const fast = loopTone({ id: 'device', kind, speed: 1 })!;
      expect(slow.frequency).toBeLessThan(fast.frequency);
      expect(fast.gain).toBeLessThanOrEqual(0.08);
      expect(loopTone({ id: 'device', kind, speed: 0 })).toBeUndefined();
      expect(loopTone({ id: 'device', kind, speed: NaN })).toBeUndefined();
    }
    expect(loopTone({ id: 'device', kind: '__proto__' as 'motor', speed: 1 })).toBeUndefined();
    expect(effectTones('victory')).toHaveLength(4);
    expect(effectTones('click')[0].duration).toBeLessThan(0.1);
  });
});
