import { World } from 'planck';
import { bodies, STEP, type Blueprint, type Kind } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { signalState } from './machine-signal-graph.ts';

export function frictionChain(count: number, reverse = false, clutch: Kind = 'heavyFrictionClutch') {
  const kinds: Kind[] = ['pulleyDrive', ...Array<Kind>(count).fill(clutch), 'pulleyTorqueLight'];
  const design: Blueprint = {
    parts: kinds.map((kind, i) => ({ id: 'shaft-' + i, kind, x: 100 + 100 * i, y: 100, a: 0 })),
    links: kinds.slice(1).map((_, i) => ({
      id: 'belt-' + i,
      type: 'belt',
      length: 100,
      from: 'shaft-' + (reverse ? i + 1 : i),
      to: 'shaft-' + (reverse ? i : i + 1),
    })),
  };
  if (reverse) {
    design.parts.reverse();
    design.links.reverse();
  }
  const world = new World();
  const live = bodies(design);
  const entries = createEntries(world, live);
  const update = connectTransmissions(world, entries, design.links, live);
  const { active } = signalState(live);
  for (let i = 1; i <= count; i++) active.add('shaft-' + i);
  const advance = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      update();
      world.step(STEP);
    }
  };
  return { world, entries, update, active, advance };
}
