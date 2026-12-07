import type { Blueprint } from '../shared/machine.ts';
import { partPorts } from '../shared/machine-ports.ts';
import { portCandidate, type PortCandidate } from './port-authoring-candidate.ts';
import { PORT_NAMES, portKey, portPartName } from './port-authoring-labels.ts';
import { sourcePort, type PortContext, type PortId } from './port-authoring-state.ts';

export type PortTarget = PortCandidate & { id: string; partId: string; portId: PortId; label: string };
const cache = new WeakMap<Blueprint, { key: string; targets: PortTarget[] }>();

export function compatiblePortTargets(s: PortContext): PortTarget[] {
  if (!s.firstLink) return [];
  const source = sourcePort(s);
  const key = JSON.stringify([s.level, s.firstLink, source]);
  const previous = cache.get(s.design);
  if (previous?.key === key) return previous.targets;
  const targets: PortTarget[] = [];
  for (const [index, part] of s.design.parts.entries()) {
    if (part.id === s.firstLink) continue;
    for (const port of partPorts(part.kind)) {
      const candidate = portCandidate(s.design, s.level, s.firstLink, part.id, source, port.id);
      if (candidate)
        targets.push({
          ...candidate,
          id: portKey(part.id, port.id),
          partId: part.id,
          portId: port.id,
          label: portPartName(part, index) + ' · ' + PORT_NAMES[port.id],
        });
    }
  }
  // Committed snapshots replace the blueprint. Pointer previews modify only the separate current-part map.
  cache.set(s.design, { key, targets });
  return targets;
}
