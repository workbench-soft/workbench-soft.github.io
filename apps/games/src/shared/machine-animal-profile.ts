/**
 * G06 animals (#1637). Speeds are in m/s, distances in pixels, times in fixed
 * ticks. Each animal decides every `THINK_TICKS` and steers in between.
 */
export type AnimalProfile =
  | { mode: 'mouse'; speed: number; sight: number }
  | { mode: 'cat'; speed: number; sight: number; pounce: number; scare: number; fleeTicks: number }
  | { mode: 'pedestrian'; speed: number; stunFall: number; stunTicks: number }
  | { mode: 'food' }
  | { mode: 'opener'; reach: number }
  | { mode: 'monkey'; sight: number }
  | { mode: 'curtain'; pull: number }
  | { mode: 'lizard'; reach: number; toss: number; cooldown: number };

export const THINK_TICKS = 10;
/** Radius in px within which a fast object or a blast scares a cat. */
export const SCARE_RADIUS = 140;
export const isCreature = (profile: AnimalProfile | undefined) =>
  profile?.mode === 'mouse' || profile?.mode === 'cat' || profile?.mode === 'pedestrian';

const outside = (value: number, min: number, max: number) => !Number.isFinite(value) || value < min || value > max;
const ticks = (value: number) => !Number.isInteger(value) || outside(value, 1, 1200);

export function animalProfileError(profile: AnimalProfile): string | undefined {
  if ('speed' in profile && outside(profile.speed, 0.2, 8)) return 'animal speed';
  if ('sight' in profile && outside(profile.sight, 20, 1200)) return 'animal sight';
  switch (profile.mode) {
    case 'cat':
      if (outside(profile.pounce, 10, 300)) return 'cat pounce';
      if (outside(profile.scare, 1, 30)) return 'cat scare';
      return ticks(profile.fleeTicks) ? 'cat flee ticks' : undefined;
    case 'pedestrian':
      if (outside(profile.stunFall, 1, 30)) return 'pedestrian stun fall';
      return ticks(profile.stunTicks) ? 'pedestrian stun ticks' : undefined;
    case 'curtain':
      return outside(profile.pull, 0.1, 20) ? 'curtain pull' : undefined;
    case 'lizard':
      if (outside(profile.reach, 10, 200)) return 'lizard reach';
      if (outside(profile.toss, 0.5, 15)) return 'lizard toss';
      return ticks(profile.cooldown) ? 'lizard cooldown' : undefined;
    case 'opener':
      return outside(profile.reach, 10, 200) ? 'opener reach' : undefined;
    default:
      return undefined;
  }
}
