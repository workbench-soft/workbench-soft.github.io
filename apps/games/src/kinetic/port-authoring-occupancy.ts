import type { Blueprint, Link } from '../shared/machine.ts';
import { partPorts } from '../shared/machine-ports.ts';
import { resolveBlueprintPorts, type PortRef } from '../shared/machine-link-ports.ts';
import { closesCombinationalCycle } from '../shared/machine-circuit-validation.ts';
import { closesTransmissionCycle, isTransmission } from '../shared/machine-transmission-rules.ts';
import { isHoistType } from '../shared/machine-hoist-rules.ts';
import { fill } from './i18n/define.ts';
import { portName } from './port-authoring-labels.ts';
import { portReasonsCopy } from './port-reasons-copy.ts';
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
  const copy = portReasonsCopy();
  for (const ref of [candidate.ports.from, candidate.ports.to]) {
    const part = design.parts.find((item) => item.id === ref.partId)!;
    const port = partPorts(part.kind).find((item) => item.id === ref.portId)!;
    if ('capacity' in port && portUseCount(design, ref) >= port.capacity)
      return fill(copy.full, { port: portName(port.id) });
  }
  const { link } = candidate;
  if (link.type === 'wire' && closesCombinationalCycle(link.from, link.to, design.links, design.parts))
    return copy.signalCycle;
  if (isTransmission(link) && closesTransmissionCycle(link.from, link.to, design.links)) return copy.driveCycle;
  if (link.type === 'hose' && airPath(design.links, link.to, link.from)) return copy.airCycle;
  if (
    (link.type === 'rope' || isHoistType(link.type)) &&
    design.links.some(
      (item) =>
        (isHoistType(link.type) ? item.type === 'rope' || isHoistType(item.type) : isHoistType(item.type)) &&
        [item.from, item.to].includes(link.to),
    )
  )
    return copy.cableTaken;
  return undefined;
}
