import type { Body } from './machine.ts';
import { hasSignalOutput, signalInputCapacity } from './machine-ports.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import type { SignalNode } from './machine-signal-order.ts';

// Observe the connected inputs actually available to a node at evaluation time.
// This is not a claim that every high input caused its output to become high.
export function signalReadRecorder(items: Body[], nodes: SignalNode<{ model: Body }>[]) {
  const inputs = new Map<string, { source: Body; port: 'signal-in' | 'set' | 'reset' }[]>();
  for (const { entry, inputs: sources, namedInputs } of nodes) {
    if (!signalInputCapacity(entry.model.kind)) continue;
    const valid = sources.filter((source) => hasSignalOutput(source.kind));
    if (valid.length)
      inputs.set(
        entry.model.id,
        valid.map((source) => ({
          source,
          port:
            namedInputs?.set?.id === source.id ? 'set' : namedInputs?.reset?.id === source.id ? 'reset' : 'signal-in',
        })),
      );
  }
  return (id: string, active: Set<string>) => {
    const sources = inputs.get(id);
    if (!sources) return;
    for (const { source, port } of sources) {
      recordPhysicsEvent(items, active.has(source.id) ? 'signal-high' : 'signal-low', source.id, id, port);
    }
  };
}
