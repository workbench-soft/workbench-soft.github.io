import { PARTS, type Kind } from './machine.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { CORNER_GUIDES, CURVED_GUIDES, TUNNEL_GUIDES } from './machine-shaped-guide-catalog.ts';

type GuideLesson = {
  guide: Kind;
  cargo: Kind;
  startX: number;
  goalX: number;
  goalY: number;
  angle?: number;
  settle?: boolean;
};

function lesson({ guide, cargo, startX, goalX, goalY, angle = 0, settle }: GuideLesson): Authored {
  const { name, detail } = PARTS[guide];
  const puzzle = mission(
    name + ' workshop',
    detail + ' Use the guide to bring the load to the receiver.',
    angle ? 'Turn the passage so the load can fall through it.' : 'Place the guide under the falling load.',
    [part('challenge-load', cargo, 480 + startX, 95)],
    [
      {
        id: 'challenge-load',
        kind: 'deliver',
        x: 480 + goalX,
        y: goalY,
        tolerance: { x: 30, y: 24 },
        viaIds: ['role-guide'],
        ...(settle ? { maxSpeed: 35 } : {}),
      },
    ],
    { [guide]: 1 },
    [part('solution-guide', guide, 480, 300, angle)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-guide', kind: guide }];
  return puzzle;
}

function catchWith(guide: keyof typeof CURVED_GUIDES | keyof typeof CORNER_GUIDES) {
  const deck = PARTS[guide].fixtures![0];
  const floor = PARTS[guide].fixtures!.find((box) => box.y > 0 && box.angle === 0) ?? deck;
  return lesson({ guide, cargo: 'ball', startX: 0, goalX: 0, goalY: 300 + floor.y - floor.h / 2 - 22, settle: true });
}

const funnelLessons = [
  lesson({ guide: 'marbleFunnel', cargo: 'marble', startX: 28, goalX: 0, goalY: 380 }),
  lesson({ guide: 'ballFunnel', cargo: 'ball', startX: 38, goalX: 0, goalY: 395 }),
  lesson({ guide: 'crateFunnel', cargo: 'crate', startX: 49, goalX: 0, goalY: 410 }),
  lesson({ guide: 'wideFunnel', cargo: 'ball', startX: 55, goalX: 0, goalY: 425 }),
];

function throughTunnel(guide: keyof typeof TUNNEL_GUIDES) {
  const cargo = guide === 'marbleTunnel' ? 'marble' : 'ball';
  const rail = PARTS[guide].fixtures![0];
  const wall = Math.abs(rail.y);
  const startX = wall - rail.h / 2 - PARTS[cargo].w / 2 + 1;
  return lesson({
    guide,
    cargo,
    startX,
    goalX: startX,
    goalY: 310 + PARTS[guide].w / 2,
    angle: Math.PI / 2,
  });
}

export const SHAPED_GUIDE_MISSIONS = [
  catchWith('shallowChute'),
  catchWith('deepChute'),
  catchWith('wideChute'),
  catchWith('longChute'),
  ...funnelLessons,
  throughTunnel('marbleTunnel'),
  throughTunnel('ballTunnel'),
  throughTunnel('crateTunnel'),
  throughTunnel('longTunnel'),
  catchWith('lowCorner'),
  catchWith('tallCorner'),
  catchWith('wideCorner'),
  lesson({ guide: 'oneWayShelf', cargo: 'ball', startX: 0, goalX: 0, goalY: 272, settle: true }),
];
