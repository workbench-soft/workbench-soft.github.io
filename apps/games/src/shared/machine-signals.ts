import type { World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import { sampleRockers } from './machine-rocker-signals.ts';
import { trackSignalSensors } from './machine-sensor-contacts.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { prepareMechanism } from './machine-mechanism-handlers.ts';
import { signalState, hasSignal } from './machine-signal-graph.ts';
import { signalReadRecorder } from './machine-signal-evidence.ts';
import { statefulEvaluator } from './machine-stateful-signals.ts';
import { isStatefulSignal } from './machine-stateful-kinds.ts';
import { setResetEvaluator } from './machine-set-reset.ts';
import { tickRegisters } from './machine-register.ts';
import { activeInputs, orderedSignalNodes } from './machine-signal-order.ts';
import { samplePulseButton } from './machine-button-pulse.ts';
import { registerSignalInspection } from './machine-signal-inspection.ts';
import { isBroken } from './machine-fire-state.ts';
export { activeSignals, signalPath } from './machine-signal-graph.ts';

/** An actuator acts while its signal is HIGH; a charge that went off by fire has acted too (G01). */
export function isPowered(items: Body[], model: Body) {
  return PARTS[model.kind].signal !== 'actuator' || hasSignal(items, model.id) || isBroken(items, model.id);
}

export function configureSignals(world: World, entries: Entry[], items: Body[], links: Link[]) {
  if (!entries.some(({ model }) => PARTS[model.kind].signal)) return () => {};
  const { active, provenance, history } = signalState(items);
  const nodes = orderedSignalNodes(entries, links);
  const observeReads = signalReadRecorder(items, nodes);
  const evaluateLatch = setResetEvaluator();
  const registers = tickRegisters(nodes);
  const pending = new Map<string, number>();
  const evaluateStateful = statefulEvaluator();
  let tick = 0;
  registerSignalInspection(items, () => ({ tick, pending }));
  trackSignalSensors(world, entries, active, history);
  const updateRockers = sampleRockers(entries, active, history);
  return () => {
    tick++;
    updateRockers();
    for (const node of nodes) {
      const { model, body, axle } = node.entry;
      const id = model.id;
      if (node.kind !== 'register') observeReads(id, active);
      const sources =
        node.kind === 'button'
          ? samplePulseButton(items, id)
            ? []
            : undefined
          : node.kind === 'register'
            ? registers.output(id)
            : node.kind === 'setReset'
              ? evaluateLatch(node, active)
              : isStatefulSignal(node.kind)
                ? evaluateStateful(node.kind, id, node.inputs, active, tick, PARTS[model.kind].countTarget)
                : activeInputs(node, active);
      let on = !!sources;
      if (node.kind === 'timer') {
        if (!sources) pending.delete(id);
        else if (!pending.has(id)) pending.set(id, tick + (model.delayTicks ?? PARTS[model.kind].timerTicks ?? 21));
        on = !!sources && tick >= pending.get(id)!;
      }
      if (on && sources) provenance.set(id, sources);
      else provenance.delete(id);
      if (on === active.has(id)) continue;
      if (on) {
        active.add(id);
        history.add(id);
      } else active.delete(id);
      if (on && PARTS[model.kind].releaseLatch && body.isStatic()) {
        body.setDynamic();
        prepareMechanism({ world, body, model, spec: PARTS[model.kind], ppm: PPM });
        body.setAwake(true);
      }
      if (axle && PARTS[model.kind].drive !== undefined) {
        axle.enableMotor(on);
        body.setAwake(true);
      }
      const speed = PARTS[model.kind].motor;
      if (speed !== undefined) body.setAngularVelocity(on ? speed : 0);
    }
    registers.sample(active, observeReads);
  };
}
