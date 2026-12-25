import { STEP, type Body, type Link } from '../machine.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { registerTransmissionGraph } from '../machine-transmission-evidence.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { driveRoom, freeDrive, limitDrive, spatialStops } from './spatial-stops.ts';
import { solveClutches } from './spatial-clutch-impulses.ts';
import { applyComponent, sampleComponent } from './spatial-transmission-dynamics.ts';
import { rigidComponents, spatialTransmissionGraph, type Coupling } from './spatial-transmission-graph.ts';

export function spatialTransmissionSolver(entries: SpatialEntry[], items: Body[], links: Link[], validate: boolean) {
  const { couplings, installed, meshes } = spatialTransmissionGraph(entries, links, validate);
  const switched = couplings.filter(({ a, b }) => a.switched || b.switched);
  const stops = spatialStops(entries);
  const engaged = ({ a, b }: Coupling) =>
    (!a.switched || hasSignal(items, a.id)) && (!b.switched || hasSignal(items, b.id));

  function configure() {
    const active = couplings.filter(engaged);
    registerTransmissionGraph(
      items,
      active.map(({ link }) => link),
    );
    const stopped = stops.map(({ axle }) => axle).filter(({ linear }) => !linear);
    return {
      components: rigidComponents(active, stopped),
      clutches: active.filter(({ torque }) => torque !== Infinity),
    };
  }

  // The active signal flags come from the snapshot when reconstructing this solver.
  const previous = switched.map(engaged);
  let graph = configure();
  return {
    installed,
    meshes,
    update() {
      let changed = false;
      for (const [index, coupling] of switched.entries()) {
        const on = engaged(coupling);
        if (on === previous[index]) continue;
        previous[index] = on;
        coupling.a.body.wakeUp();
        coupling.b.body.wakeUp();
        changed = true;
      }
      if (changed) {
        if (stops.length) graph.components.forEach(freeDrive);
        graph = configure();
      }
      if (!stops.length) return;
      for (const component of graph.components) {
        const room = driveRoom(component, stops);
        if (room) limitDrive(component, room);
      }
    },
    project() {
      const motions = graph.components.map(sampleComponent).filter((motion) => motion !== undefined);
      solveClutches(items, motions, graph.clutches);
      for (const motion of motions) {
        const room = stops.length ? driveRoom(motion.component, stops) : undefined;
        // A drive at its stop keeps no speed that would carry it through on the next tick.
        if (room)
          motion.speed = Math.max(Math.min(room[0], 0) / STEP, Math.min(Math.max(room[1], 0) / STEP, motion.speed));
        applyComponent(items, motion);
      }
    },
  };
}
