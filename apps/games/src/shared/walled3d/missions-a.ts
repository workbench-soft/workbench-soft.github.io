import { compileTunnel } from '../machine-tunnel.ts';
import { ball, cup, floorAround, pocket, rampUnder, slab } from '../spatial-missions/geometry.ts';
import { walled3d } from './builder.ts';
import { seated, tube } from './geometry.ts';
import { WALLED3D_TEXT_01 } from './text-01.ts';
import { WALLED3D_FAN_NOTE, WALLED3D_TEXT_02 } from './text-02.ts';
import { WALLED3D_TEXT_03 } from './text-03.ts';
import { WALLED3D_TEXT_04 } from './text-04.ts';

const D = Math.PI / 180;
const fanNiche = (at: number) => ({ at, side: 'left' as const, depth: 50, accepts: ['fan' as const], a: 0.5 });
const NICHES = tube('niches', [[140, 20, 0], [140, 300, 0], [200, 400, 0], [300, 450, 0], [380, 470, 0], [460, 450, 0], [580, 300, 0], [660, 330, 0], [740, 520, 0], [790, 580, 0]], { niches: [fanNiche(540), fanNiche(908)] }); // prettier-ignore
const HILL = [[262, 240], [262, 320], [295, 390], [400, 480], [530, 445], [650, 560], [720, 580]] as const; // prettier-ignore
const WALL = -150;

export const WALLED3D_A = [
  walled3d(
    { difficulty: 'Apprentice', concepts: ['tunnel', 'yaw', 'momentum'], estimateMinutes: 4,
      twist: 'The ramp only aims the ball; the drop into the shaft gives it the speed for the hill.',
      alternatives: ['a ramp turned 25° placed a little lower'], forbidden: ['a part inside the tunnel'] }, // prettier-ignore
    WALLED3D_TEXT_01,
    {
      parts: [ball(100, 40, -150)],
      goals: [cup(850, -62)],
      terrain: [...floorAround(850, -62), ...pocket(850, -62, 0)],
      tunnels: [
        tube(
          'hill',
          HILL.map(([x, y]) => [x, y, -62] as const),
        ),
      ],
      solution: [rampUnder('solution-ramp-1', 100, 160, -150, -30 * D, 15 * D)],
    },
  ),
  walled3d(
    { difficulty: 'Engineer', concepts: ['niche', 'fan', 'tunnel'], estimateMinutes: 5,
      twist: 'The fan has to sit before the dip, upstream of where the ball stops.',
      alternatives: ['the fan nudged 4 px, which snaps back into its niche'], forbidden: ['a fan outside a niche', 'the niche past the hill'] }, // prettier-ignore
    WALLED3D_TEXT_02,
    {
      parts: [ball(140, 60, 0)],
      goals: [cup(880, 0)],
      terrain: [...floorAround(880, 0), ...pocket(880, 0, 0)],
      tunnels: [NICHES],
      buildOnlyInZones: true,
      solution: [seated('solution-fan', 'fan', compileTunnel(NICHES, true).sockets[0])],
      note: WALLED3D_FAN_NOTE,
    },
  ),
  walled3d(
    { difficulty: 'Apprentice', concepts: ['fork', 'yaw', 'build zone'], estimateMinutes: 4,
      twist: 'Both shafts sit under the same box; only the ramp’s turn decides which one the ball takes.',
      alternatives: ['a ramp turned 80° to 100°'], forbidden: ['a ramp outside the marked box'] }, // prettier-ignore
    WALLED3D_TEXT_03,
    {
      parts: [ball(300, 60, 0)],
      goals: [cup(300, -480)],
      terrain: [...floorAround(300, -480, 0, 960, -580, 300), ...pocket(300, -480, Math.PI / 2)],
      tunnels: [
        tube('deep', [[300, 270, -185], [300, 400, -185], [300, 470, -260], [300, 560, -360], [300, 580, -410]]), // prettier-ignore
        tube('left', [
          [115, 270, 0],
          [115, 400, 0],
          [70, 500, 0],
          [40, 560, 0],
        ]),
      ],
      zones: [
        { id: 'ramp-box', kind: 'buildOnly', x: 300, y: 190, z: 0, size: { w: 360, h: 160, d: 360 }, accepts: ['ramp'] }, // prettier-ignore
        { id: 'spikes', kind: 'hazard', x: 30, y: 590, z: 0, size: { w: 60, h: 60, d: 120 } },
      ],
      buildOnlyInZones: true,
      solution: [rampUnder('solution-ramp-1', 300, 180, 0, 90 * D, 15 * D)],
    },
  ),
  walled3d(
    { difficulty: 'Engineer', concepts: ['window', 'height', 'no-build zone'], estimateMinutes: 5,
      twist: 'The ramp must end at window height, because parts can’t stand behind the wall.',
      alternatives: ['a ramp 10 px lower'], forbidden: ['a part behind the wall'] }, // prettier-ignore
    WALLED3D_TEXT_04,
    {
      parts: [ball(430, 60, -10)],
      goals: [cup(430, -330)],
      terrain: [
        ...floorAround(430, -330),
        ...pocket(430, -330, Math.PI / 2),
        slab('wall-left', 185, 460, WALL, 370, 320, 20),
        slab('wall-right', 725, 460, WALL, 470, 320, 20),
        slab('wall-top', 430, 370, WALL, 120, 140, 20),
        slab('wall-sill', 430, 580, WALL, 120, 80, 20),
      ],
      zones: [{ id: 'behind', kind: 'noBuild', x: 480, y: 400, z: -400, size: { w: 960, h: 800, d: 480 } }],
      solution: [rampUnder('solution-ramp-1', 430, 450, -10, 90 * D, 15 * D)],
    },
  ),
];
