import { describe, expect, it } from 'vitest';
import { impactTone } from '../kinetic/sound-synthesis.ts';
import { mechanismContract } from './machine-catalog-contract.ts';
import { PARTS, type Kind } from './machine.ts';
import { soundMaterial } from './machine-sound-material.ts';

describe('M01 audio cue of each part', () => {
  it('names a voice the synthesiser plays for every kind', () => {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const { impact } = mechanismContract(kind).audio;
      expect(impact).toBe(soundMaterial(kind));
      expect({ kind, tone: impactTone({ id: kind, material: impact, level: 1 }) }).toMatchObject({
        tone: { gain: 0.22 },
      });
    }
  });

  it.each([
    ['dominoHeavy', 'wood'],
    ['seesaw', 'wood'],
    ['bowling', 'wood'],
    ['beachBall', 'rubber'],
    ['vase', 'glass'],
    ['cat', 'soft'],
    ['banana', 'soft'],
    ['finishBell', 'bell'],
    ['ball', 'metal'],
    ['cannonball', 'metal'],
    ['toyRoadster', 'metal'],
  ] as const)('gives %s the voice %s', (kind, voice) => {
    expect(soundMaterial(kind)).toBe(voice);
  });

  it('keeps the voice of the parts that had one', () => {
    const kept: Partial<Record<Kind, string>> = {
      crate: 'wood',
      lever: 'wood',
      ice: 'glass',
      cork: 'soft',
      post: 'rubber',
    };
    for (const [kind, voice] of Object.entries(kept)) expect(soundMaterial(kind as Kind)).toBe(voice);
  });
});
