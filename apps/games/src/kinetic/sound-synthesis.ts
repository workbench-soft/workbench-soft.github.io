import type { MachineSoundImpact, MachineSoundLoop } from '../shared/machine-sound-types.ts';

export type SoundCue = 'click' | 'signal' | 'victory' | 'preview';

export type SoundTone = {
  frequency: number;
  endFrequency?: number;
  type: OscillatorType;
  gain: number;
  duration?: number;
  delay?: number;
};

const materials = {
  wood: [180, 90, 0.08, 'triangle'],
  metal: [620, 350, 0.24, 'triangle'],
  rubber: [140, 55, 0.14, 'sine'],
  glass: [1050, 780, 0.27, 'sine'],
  soft: [95, 45, 0.06, 'sine'],
  bell: [1175, 1175, 0.22, 'triangle'],
  gong: [294, 290, 0.27, 'triangle'],
  squeak: [520, 870, 0.16, 'sine'],
} as const;

export function impactTone(event: MachineSoundImpact): SoundTone | undefined {
  if (!Object.hasOwn(materials, event.material)) return;
  const profile = materials[event.material];
  if (!profile || !Number.isFinite(event.level) || event.level <= 0) return;
  const [frequency, endFrequency, duration, type] = profile;
  const level = Math.min(1, event.level);
  return { frequency, endFrequency, duration, type, gain: 0.22 * level };
}

export function effectTones(kind: SoundCue): SoundTone[] {
  if (kind === 'preview') return [{ frequency: 520, endFrequency: 780, duration: 0.18, gain: 0.1, type: 'sine' }];
  if (kind === 'victory')
    return [392, 494, 587, 784].map((frequency, i) => ({
      frequency,
      duration: 0.24,
      gain: 0.18,
      delay: i * 0.09,
      type: 'sine',
    }));
  return [
    {
      frequency: kind === 'click' ? 460 : 880,
      endFrequency: kind === 'click' ? 180 : 660,
      duration: kind === 'click' ? 0.04 : 0.1,
      gain: kind === 'click' ? 0.12 : 0.1,
      type: 'triangle',
    },
  ];
}

const devices = {
  motor: [70, 100, 'triangle'],
  fan: [75, 65, 'sawtooth'],
  hamster: [42, 45, 'triangle'],
  belt: [48, 38, 'triangle'],
  wheel: [62, 64, 'sine'],
} as const;

export function loopTone(loop: MachineSoundLoop): SoundTone | undefined {
  if (!Object.hasOwn(devices, loop.kind)) return;
  const profile = devices[loop.kind];
  if (!profile || !Number.isFinite(loop.speed) || loop.speed <= 0) return;
  const [base, range, type] = profile;
  const speed = Math.min(1, loop.speed);
  return { frequency: base + range * speed, gain: 0.025 + speed * 0.055, type };
}
