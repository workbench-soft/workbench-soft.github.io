import { World } from 'planck';
import type { Body, Link } from './machine.ts';
import { trackImpacts } from './machine-impacts.ts';
import { trackContacts } from './machine-contacts.ts';
import { tickPhysics, type PhysicsTickContext } from './machine-physics-stages.ts';
import { connectWelds } from './machine-weld-physics.ts';
import { connectSprings } from './machine-spring-physics.ts';
import { ratchetUpdater } from './machine-ratchet-physics.ts';
import { toyUpdater } from './machine-toy-physics.ts';
import { cyclingSlideUpdater } from './machine-cycling-slide.ts';
import { configureOneWayGuides } from './machine-one-way-guide.ts';
import { createEntries, PPM } from './machine-physics-bodies.ts';
import { configureBelts, fieldUpdater } from './machine-forces.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { connectHoists } from './machine-hoist-physics.ts';
import { connectRopes } from './machine-rope-physics.ts';
import { configureSignals } from './machine-signals.ts';
import { observeTransmissionLoads } from './machine-transmission-observer.ts';
import { balloonUpdater } from './machine-balloon-physics.ts';
import { pneumaticUpdater } from './machine-pneumatic-physics.ts';
import { deviceUpdater } from './machine-device-physics.ts';
import { createTerrain } from './machine-terrain-physics.ts';
import { applyAirDensity } from './machine-world-air.ts';
import { planarRealm } from './machine-planar-realm.ts';
import { fireUpdater } from './machine-fire-physics.ts';
import { GRAVITY_PX, worldConditionsOf } from './machine-world-conditions.ts';

// Planck uses metres, kilograms and seconds; the shared blueprint uses pixels.
type Simulation = PhysicsTickContext;
const simulations = new WeakMap<Body[], Simulation>();

function createSimulation(items: Body[], links: Link[]): Simulation {
  const conditions = worldConditionsOf(items);
  const world = new World({ gravity: { x: 0, y: (GRAVITY_PX * conditions.gravity) / PPM } });
  const entries = createEntries(world, items, links);
  applyAirDensity(entries, conditions.airDensity);
  configureOneWayGuides(world, entries);
  const updateRatchets = ratchetUpdater(entries);
  const updateSlides = cyclingSlideUpdater(entries);
  const updateToys = toyUpdater(world, entries);
  connectWelds(world, entries, links);
  connectSprings(world, entries, links);
  const updateWinches = connectRopes(world, entries, links, items);
  connectHoists(world, entries, links);
  const updateClutches = connectTransmissions(world, entries, links, items);
  trackContacts(world, items, entries);
  trackImpacts(world, items, entries);
  const signals = configureSignals(world, entries, items, links);
  configureBelts(world, entries, items);
  const fields = fieldUpdater(world, entries, items);
  const balloons = balloonUpdater(entries, conditions.airDensity);
  const fire = fireUpdater(planarRealm(world, entries, items), entries, items);
  const pneumatics = pneumaticUpdater(entries, items, links);
  const devices = deviceUpdater(world, entries, items, links);
  const observeZones = createTerrain(world, items, entries);
  const observeLoads = observeTransmissionLoads(world, entries, links, items);
  return {
    world,
    entries,
    observeStep: observeZones
      ? () => {
          observeLoads?.();
          observeZones();
        }
      : observeLoads,
    updateFields: () => {
      signals();
      updateClutches();
      updateRatchets();
      updateSlides();
      updateToys();
      fields();
      balloons();
      fire();
      pneumatics();
      devices();
      updateWinches();
    },
  };
}

// Each immutable run owns one persistent world, including contact warm-starts and sleeping bodies.
// Reset/edit creates a new model array; old worlds can then be collected.
export function step(items: Body[], links: Link[]) {
  let simulation = simulations.get(items);
  if (!simulation) {
    simulation = createSimulation(items, links);
    simulations.set(items, simulation);
  }
  tickPhysics(items, simulation);
}

export function planarSleeping(items: Body[]): boolean {
  return simulations.get(items)?.entries.every(({ body }) => !body.isDynamic() || !body.isAwake()) ?? false;
}
