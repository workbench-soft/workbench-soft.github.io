import type { Blueprint, Link } from '../shared/machine.ts';
import { makeConnection } from '../shared/machine-wires.ts';
import { resolveLinkPorts } from '../shared/machine-link-ports.ts';
import { partPorts } from '../shared/machine-ports.ts';
import type { PortId } from './port-authoring-state.ts';

export function portCandidate(
  design: Blueprint,
  level: number,
  from: string,
  to: string,
  fromPort: PortId | '' = '',
  toPort: PortId | '' = '',
  named?: Link['targetPort'],
) {
  const a = design.parts.find((part) => part.id === from);
  const b = design.parts.find((part) => part.id === to);
  if (!a || !b || a.id === b.id) return;
  const firstPorts = partPorts(a.kind).filter((port) => !fromPort || port.id === fromPort);
  const secondPorts = partPorts(b.kind).filter((port) => !toPort || port.id === toPort);
  if (
    !firstPorts.some((left) =>
      secondPorts.some(
        (right) =>
          left.channel === right.channel && (left.direction === 'bidirectional' || left.direction !== right.direction),
      ),
    )
  )
    return;
  const role = named ?? [fromPort, toPort].find((port): port is 'set' | 'reset' => port === 'set' || port === 'reset');
  const parts = new Map([
    [a.id, a],
    [b.id, b],
  ]);
  for (const [start, end] of [
    [a, b],
    [b, a],
  ]) {
    const link = makeConnection(start, end, design.links, level, 'port-preview', design.parts, role, design.space);
    if (!link) continue;
    const ports = resolveLinkPorts(link, parts);
    if (!ports) continue;
    const first = ports.from.partId === a.id ? ports.from : ports.to;
    const second = ports.from.partId === b.id ? ports.from : ports.to;
    if ((fromPort && first.portId !== fromPort) || (toPort && second.portId !== toPort)) continue;
    return { link, ports };
  }
}

export type PortCandidate = NonNullable<ReturnType<typeof portCandidate>>;
