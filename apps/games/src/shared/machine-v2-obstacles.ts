import { V2Build, type Endpoint } from './machine-v2-build.ts';

// A locked barrier intercepts the powered launch. It is part of the required
// physical event path, rather than geometry added solely to change the seed.
export function v2CatchBarrier(build: V2Build, actuator: Endpoint, payload: Endpoint) {
  const barrier = build.add('catch-barrier', 'catch-barrier', 630, 430, true);
  build.connect(payload, barrier, 'contact');
  const goal = build.puzzle.level.goals.at(-1)!;
  goal.x = 604;
  goal.y = 400;
  goal.viaIds = [...actuator.route, barrier.ref];
  goal.evidence = {
    schemaVersion: 1,
    sequence: [
      { type: 'contact', sourceId: actuator.ref, targetId: payload.ref },
      { type: 'contact', sourceId: barrier.ref, targetId: payload.ref },
    ],
  };
  build.puzzle.level.description +=
    ' The launched payload must then strike the receiver barrier; crossing the target alone does not count.';
}
