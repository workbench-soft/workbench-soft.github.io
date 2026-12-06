import type { Blueprint, Link } from '../shared/machine.ts';
import { partPorts } from '../shared/machine-ports.ts';
import { resolveBlueprintPorts, type PortRef } from '../shared/machine-link-ports.ts';
import { closesCombinationalCycle } from '../shared/machine-circuit-validation.ts';
import { closesTransmissionCycle, isTransmission } from '../shared/machine-transmission-rules.ts';
import { isHoistType } from '../shared/machine-hoist-rules.ts';
import { PORT_NAMES } from './port-authoring-labels.ts';
import type { PortCandidate } from './port-authoring-candidate.ts';

const usage = new WeakMap<Blueprint, Map<string, number>>();
export function portUseCount(design: Blueprint, ref: PortRef) {
  let counts = usage.get(design);
  if (!counts) {
    counts = new Map();
    for (const { from, to } of resolveBlueprintPorts(design).resolved)
      for (const port of [from, to]) {
        const key = JSON.stringify(port);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    usage.set(design, counts);
  }
  return counts.get(JSON.stringify({ partId: ref.partId, portId: ref.portId })) ?? 0;
}

function airPath(links: Link[], start: string, target: string) {
  const pending = [start],
    seen = new Set<string>();
  for (let i = 0; i < pending.length; i++) {
    const id = pending[i];
    if (id === target) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const link of links) if (link.type === 'hose' && link.from === id) pending.push(link.to);
  }
  return false;
}

export function portOccupancyReason(design: Blueprint, candidate: PortCandidate) {
  for (const ref of [candidate.ports.from, candidate.ports.to]) {
    const part = design.parts.find((item) => item.id === ref.partId)!;
    const port = partPorts(part.kind).find((item) => item.id === ref.portId)!;
    if ('capacity' in port && portUseCount(design, ref) >= port.capacity)
      return PORT_NAMES[port.id] + ' is full. Remove one of its existing connections or choose another port.';
  }
  const { link } = candidate;
  if (link.type === 'wire' && closesCombinationalCycle(link.from, link.to, design.links, design.parts))
    return 'This signal path would create a combinational cycle. Break the loop or use a tick register.';
  if (isTransmission(link) && closesTransmissionCycle(link.from, link.to, design.links))
    return 'This drive would close a constrained loop. Remove a drive connection before joining these components.';
  if (link.type === 'hose' && airPath(design.links, link.to, link.from))
    return 'This air hose would create a pressure cycle. Break the return path or choose another inlet.';
  if (
    (link.type === 'rope' || isHoistType(link.type)) &&
    design.links.some(
      (item) =>
        (isHoistType(link.type) ? item.type === 'rope' || isHoistType(item.type) : isHoistType(item.type)) &&
        [item.from, item.to].includes(link.to),
    )
  )
    return 'That load already belongs to a rope or hoist. Disconnect its current cable before attaching a hoist.';
  return undefined;
}
