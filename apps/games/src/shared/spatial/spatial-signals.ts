import { isStatefulSignal } from '../machine-stateful-kinds.ts';
import { statefulEvaluator } from '../machine-stateful-signals.ts';
import { tickRegisters } from '../machine-register.ts';
import { samplePulseButton } from '../machine-button-pulse.ts';
import { signalReadRecorder } from '../machine-signal-evidence.ts';
import { registerSignalInspection } from '../machine-signal-inspection.ts';
import { activeInputs, orderedSignalNodes } from '../machine-signal-order.ts';
import { PARTS, type Body, type Link } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialSupport } from './spatial-catalog.ts';
import { spatialRegisterSamples } from './spatial-register-state.ts';
import { spatialStatefulRun } from './spatial-stateful-state.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';
import { spatialSetResetSources } from './spatial-set-reset.ts';
import { tickTimer } from './spatial-timer-clock.ts';
import { spatialTimerClock, timerDefinition } from './spatial-timer-state.ts';

const byId = (a: Link, b: Link) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Same signal order as Planck. Sensors sample after physics, circuits before it. */
export function spatialSignalUpdater(entries: SpatialEntry[], items: Body[], links: Link[]) {
  const supported = entries.filter(({ model }) => {
    return !!PARTS[model.kind].signal && spatialSupport(model.kind).state === 'ready';
  });
  const nodes = orderedSignalNodes(supported, links.toSorted(byId));
  if (!nodes.length) return () => {};
  const { active, history, provenance } = spatialSensorState(items);
  const observeReads = signalReadRecorder(items, nodes);
  const clock = spatialTimerClock(items);
  const run = spatialStatefulRun(items);
  const evaluate = statefulEvaluator(run.memory);
  const registers = tickRegisters(nodes, spatialRegisterSamples(items));
  // The spatial clock stores remaining ticks directly, so the inspection epoch is zero.
  registerSignalInspection(items, () => ({ tick: 0, pending: clock }));
  return () => {
    const tick = ++run.tick;
    for (const node of nodes) {
      const id = node.entry.model.id;
      if (node.kind !== 'register') observeReads(id, active);
      const sources =
        node.kind === 'button'
          ? samplePulseButton(items, id)
            ? []
            : undefined
          : node.kind === 'setReset'
            ? spatialSetResetSources(id, node.namedInputs, active)
            : node.kind === 'register'
              ? registers.output(id)
              : isStatefulSignal(node.kind)
                ? evaluate(node.kind, id, node.inputs, active, tick, PARTS[node.entry.model.kind].countTarget)
                : activeInputs(node, active);
      const on = node.kind === 'timer' ? tickTimer(clock, timerDefinition(node.entry.model), !!sources) : !!sources;
      if (on && sources) {
        provenance.set(id, sources);
        active.add(id);
        history.add(id);
      } else {
        provenance.delete(id);
        active.delete(id);
      }
    }
    registers.sample(active, observeReads);
  };
}
