import { ball, cup, floorAround, piece, pocket, rampUnder, slab } from '../spatial-missions/geometry.ts';
import { walled3d } from './builder.ts';
import { cupFor, door, floorTwo, pocketFor, tilted } from './geometry.ts';
import { WALLED3D_TEXT_05 } from './text-05.ts';
import { WALLED3D_TEXT_06 } from './text-06.ts';
import { WALLED3D_TEXT_07 } from './text-07.ts';
import { WALLED3D_TEXT_08 } from './text-08.ts';

const D = Math.PI / 180;
const SLOPE = 15 * D;
const gate = (id: string, order: number, x: number, y: number, z: number, w: number, h: number, d: number) => ({
  id,
  kind: 'gate' as const,
  order,
  x,
  y,
  z,
  size: { w, h, d },
});

export const WALLED3D_B = [
  walled3d(
    { difficulty: 'Engineer', concepts: ['gate order', 'yaw', 'flight'], estimateMinutes: 5,
      twist: 'The first gate stands upright and the second lies flat, so the ball must change plane between them.',
      alternatives: ['the ramp nudged 4 px along any axis'], forbidden: ['a ramp that skips the flat gate'] }, // prettier-ignore
    WALLED3D_TEXT_05,
    {
      parts: [ball(150, 60, 0), rampUnder('challenge-ramp', 150, 140, 0, 0, SLOPE)],
      goals: [cup(650, -182)],
      terrain: [...floorAround(650, -182), ...pocket(650, -182, 0.58)],
      zones: [gate('ring-up', 1, 303, 195, 0, 20, 90, 90), gate('ring-flat', 2, 475, 450, -64, 70, 20, 70)],
      solution: [rampUnder('solution-ramp-1', 375, 350, 20, 90 * D, SLOPE)],
    },
  ),
  walled3d(
    { difficulty: 'Inventor', concepts: ['door', 'switch', 'weight'], estimateMinutes: 6,
      twist: 'The ramp moves the second ball, not the one that scores.',
      alternatives: ['a ramp 10 px lower'], forbidden: ['a part touching the door'] }, // prettier-ignore
    WALLED3D_TEXT_06,
    {
      parts: [
        ball(560, 570, 0),
        { ...ball(240, 60, 120), id: 'challenge-weight' },
        piece('challenge-switch', 'limitSwitch', 392, 584, 0),
      ],
      goals: [cup(770, 0)],
      terrain: [
        ...floorAround(770, 0),
        ...pocket(770, 0, 0),
        tilted('bay', 565, 612, 0, 190, 16, 100, 0.1),
        slab('bay-back', 466, 570, 0, 12, 100, 124),
        slab('bay-near', 560, 570, 56, 200, 100, 12),
        slab('bay-far', 560, 570, -56, 200, 100, 12),
        door('door', 668, 556, 0, 20, 108, 100, 'challenge-switch'),
        tilted('bed', 300, 612, 0, 190, 16, 100, 0.08),
        slab('bed-far', 300, 575, -56, 200, 80, 12),
      ],
      solution: [rampUnder('solution-ramp-1', 240, 520, 120, 90 * D, SLOPE)],
    },
  ),
  walled3d(
    { difficulty: 'Apprentice', concepts: ['sorting', 'yaw', 'two goals'], estimateMinutes: 4,
      twist: 'Each cup takes only its own ball, so swapping the turns loses both.',
      alternatives: ['either ramp nudged 4 px along any axis'], forbidden: ['both balls in one cup'] }, // prettier-ignore
    WALLED3D_TEXT_07,
    {
      parts: [ball(200, 120, -100), piece('challenge-bearing', 'steel', 200, 300, 100)],
      goals: [cupFor('challenge-ball', 509, -279), cupFor('challenge-bearing', 509, 281)],
      terrain: [...floorTwo(509, -279, 281), ...pocketFor('brass', 509, -279, 0.53), ...pocketFor('steel', 509, 281, -0.53)], // prettier-ignore
      level: { completion: 'accumulate' },
      solution: [
        rampUnder('solution-ramp-1', 200, 460, -100, 30 * D, SLOPE),
        rampUnder('solution-ramp-2', 200, 460, 100, -30 * D, SLOPE, 50),
      ],
    },
  ),
  walled3d(
    { difficulty: 'Apprentice', concepts: ['economy', 'yaw'], estimateMinutes: 3,
      twist: 'The box holds three ramps; the efficiency star asks for one.',
      alternatives: ['two ramps in an L-turn'], forbidden: ['a fourth ramp'] }, // prettier-ignore
    WALLED3D_TEXT_08,
    {
      parts: [ball(180, 200, 160)],
      goals: [cup(530, -133)],
      terrain: [...floorAround(530, -133), ...pocket(530, -133, 0.68)],
      level: { budget: 3, inventory: { ramp: 3 } },
      solution: [rampUnder('solution-ramp-1', 180, 420, 160, 40 * D, SLOPE)],
    },
  ),
];
