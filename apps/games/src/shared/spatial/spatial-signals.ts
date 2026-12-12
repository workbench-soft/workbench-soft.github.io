import { signalReadRecorder } from '../machine-signal-evidence.ts';
import { activeInputs, orderedSignalNodes } from '../machine-signal-order.ts';
import { PARTS, type Body, type Link } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialSupport } from './spatial-catalog.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';

const byId = (a: Link, b: Link) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Same combinational truth tables as Planck. Sensors sample after physics, circuits before it. */
export function spatialSignalUpdater(entries: SpatialEntry[], items: Body[], links: Link[]) {
  const supported = entries.filter(({ model }) => {
    return !!PARTS[model.kind].signal && spatialSupport(model.kind).state === 'ready';
  });
  const nodes = orderedSignalNodes(supported, links.toSorted(byId));
  if (!nodes.length) return () => {};
  const { active, history, provenance } = spatialSensorState(items);
  const observeReads = signalReadRecorder(items, nodes);
  return () => {
    for (const node of nodes) {
      const id = node.entry.model.id;
      observeReads(id, active);
      const sources = activeInputs(node, active);
      if (sources) {
        provenance.set(id, sources);
        active.add(id);
        history.add(id);
      } else {
        provenance.delete(id);
        active.delete(id);
      }
    }
  };
}
