import { V2Build } from './machine-v2-build.ts';
import { v2Source } from './machine-v2-sources.ts';
import { v2CatchBarrier } from './machine-v2-obstacles.ts';

const DELIVERIES = [
  { fragment: 'fan', kind: 'ball', x: 410, y: 130, ax: 310, ay: 130, gx: 500, gy: 180, field: true },
  { fragment: 'magnet', kind: 'steel', x: 400, y: 150, ax: 510, ay: 170, gx: 470, gy: 195, field: true },
  { fragment: 'hamster', kind: 'ball', x: 520, y: 110, ax: 480, ay: 300, gx: 574, gy: 344, field: false },
  { fragment: 'conveyor', kind: 'crate', x: 385, y: 125, ax: 455, ay: 301, gx: 535, gy: 265, field: false },
] as const;

export function v2Delivery(build: V2Build, value: number) {
  const spec = DELIVERIES[(value >>> 5) % DELIVERIES.length];
  const source = v2Source(build, 'optical', 'source', 170);
  // This trigger's 35-pixel gap is the established field/hamster training geometry.
  source.part.y = 115;
  build.puzzle.level.parts.find((part) => part.id === 'challenge-source-payload')!.y = 80;
  const stage = build.add(value & 1 ? 'or' : 'relay', 'permission', 270, 400);
  const actuator = build.add(spec.fragment, 'actuator', spec.ax, spec.ay);
  const payload = build.body(spec.kind, spec.fragment, 'payload', spec.x, spec.y);
  build.connect(source, stage);
  build.connect(stage, actuator);
  build.connect(actuator, payload, spec.field ? 'field' : 'contact');
  build.puzzle.level.goals.push({
    id: payload.part.id,
    kind: 'deliver',
    x: spec.gx,
    y: spec.gy,
    viaIds: actuator.route,
    evidence: {
      schemaVersion: 1,
      sequence: [
        {
          type: spec.field ? 'field' : 'contact',
          sourceId: actuator.ref,
          targetId: payload.ref,
        },
      ],
    },
  });
  build.puzzle.level.description += ' Use the ' + spec.fragment + ' to move the ' + spec.kind + ' into the receiver.';
  if (spec.fragment === 'hamster' && value & 2) v2CatchBarrier(build, actuator, payload);
}
