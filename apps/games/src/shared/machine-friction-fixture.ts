import { World } from 'planck';
import { bodies, PARTS, STEP, type Blueprint, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { signalState } from './machine-signal-graph.ts';

export function frictionPair(first: Kind = 'pulleyTorqueHeavy', second: Kind = 'lightFrictionClutch', reverse = false) {
  const design: Blueprint = {
    parts: [part('a', first, 200, 200), part('b', second, 400, 200)],
    links: [{ id: 'belt', type: 'belt', from: reverse ? 'b' : 'a', to: reverse ? 'a' : 'b', length: 200 }],
  };
  const world = new World();
  const live = bodies(design);
  const entries = createEntries(world, live);
  const update = connectTransmissions(world, entries, design.links, live);
  const { active } = signalState(live);
  for (const item of live) if (PARTS[item.kind].clutch) active.add(item.id);
  return { design, world, live, entries, update, active };
}

export function frictionCircuit(): Blueprint {
  return {
    parts: [
      part('drive', 'pulleyTorqueHeavy', 200, 300),
      part('clutch', 'lightFrictionClutch', 400, 300),
      part('load', 'pulleyDrive', 600, 300),
      part('clock', 'clock', 400, 100),
    ],
    links: [
      { id: 'drive-clutch', type: 'belt', from: 'drive', to: 'clutch', length: 200 },
      { id: 'clutch-load', type: 'belt', from: 'clutch', to: 'load', length: 200 },
      { id: 'wire', type: 'wire', from: 'clock', to: 'clutch', length: 200 },
    ],
  };
}

export function advancePair(pair: ReturnType<typeof frictionPair>, ticks: number) {
  for (let tick = 0; tick < ticks; tick++) {
    pair.update();
    pair.world.step(STEP);
  }
}
