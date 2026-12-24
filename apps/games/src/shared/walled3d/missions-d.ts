import { ball, cup, floorAround, piece, pocket, slab } from '../spatial-missions/geometry.ts';
import { walled3d } from './builder.ts';
import { cupFor, door, floorTwo, seated, tilted } from './geometry.ts';
import { chuteThrough } from './missions-c.ts';
import { WALLED3D_NOTE_10, WALLED3D_TEXT_10 } from './text-10.ts';
import { WALLED3D_NOTE_11, WALLED3D_TEXT_11 } from './text-11.ts';

const [FAR, SIDE] = [680, 190];
/** Tall backstops a little behind a cup: nine of ten hand-drawn crossings still end in the cups. */
const stops = (tag: string, z: number, out: 1 | -1) => [
  slab('stop-x-' + tag, FAR + 58, 500, z, 22, 240, 138),
  slab('stop-z-' + tag, FAR, 500, z + out * 58, 116, 240, 22),
];

const NICHE = { id: 'niche', x: 380, y: 320, z: -200, accepts: ['runnerWheel'] } as const;

export const WALLED3D_D = [
  walled3d(
    { difficulty: 'Engineer', concepts: ['crossing', 'clearance', 'two goals'], estimateMinutes: 6,
      twist: 'Two chutes at one height block each other, so one has to pass over the other with room for a ball.',
      alternatives: ['either chute on top'], forbidden: ['both chutes at one height'] }, // prettier-ignore
    WALLED3D_TEXT_10,
    {
      parts: [ball(200, 120, -SIDE), piece('challenge-bearing', 'steel', 200, 120, SIDE)],
      goals: [cupFor('challenge-ball', FAR, SIDE), cupFor('challenge-bearing', FAR, -SIDE)],
      terrain: [...floorTwo(FAR, -SIDE, SIDE), ...stops('brass', SIDE, 1), ...stops('steel', -SIDE, -1)],
      level: { completion: 'accumulate' },
      solution: [
        chuteThrough('solution-chute-1', [
          [160, 170, -220],
          [590, 450, 120],
        ]),
        chuteThrough('solution-chute-2', [
          [160, 260, 220],
          [590, 570, -120],
        ]),
      ],
      note: WALLED3D_NOTE_10,
    },
  ),
  walled3d(
    { difficulty: 'Inventor', concepts: ['belt', 'depth plane', 'door'], estimateMinutes: 6,
      twist: 'A belt joins two axles only in one depth plane, and the generator turns behind the wall.',
      alternatives: ['the wheel anywhere in the plane of the generator'], forbidden: ['a wheel in front of the wall'] }, // prettier-ignore
    WALLED3D_TEXT_11,
    {
      parts: [ball(330, 500, 0), piece('challenge-generator', 'beltGenerator', 620, 300, NICHE.z)],
      goals: [cup(700, 0)],
      terrain: [
        ...floorAround(700, 0),
        ...pocket(700, 0, 0),
        tilted('bed', 360, 560, 0, 240, 16, 90, 0.12),
        door('door', 500, 540, 0, 16, 120, 90, 'challenge-generator'),
        slab('niche-floor', 380, 382, NICHE.z, 120, 16, 120),
        slab('niche-front', 380, 310, -132, 120, 160, 16),
        slab('screen', 620, 240, -132, 120, 300, 16),
      ],
      sockets: [NICHE],
      level: { transmissions: 1 },
      solution: [seated('solution-wheel', 'runnerWheel', NICHE)],
      wires: [['solution-wheel', 'challenge-generator']],
      note: WALLED3D_NOTE_11,
    },
  ),
];
