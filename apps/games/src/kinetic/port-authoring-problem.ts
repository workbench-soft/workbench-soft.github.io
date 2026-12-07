import { LIMIT, type Link } from '../shared/machine.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { portGeometryReason } from './port-authoring-geometry-reason.ts';
import { portOccupancyReason } from './port-authoring-occupancy.ts';
import { selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';

export function portProblem(s: PortContext, target = s.selected, named?: Link['targetPort']) {
  const a = s.design.parts.find((part) => part.id === s.firstLink);
  const b = s.design.parts.find((part) => part.id === target);
  if (!a || !b) return 'Choose an existing part and port before connecting.';
  if (a.id === b.id) return 'Choose a different part, or cancel this connection.';
  const from = sourcePort(s),
    to = named ?? selectedPort(s, target);
  if (portCandidate(s.design, s.level, a.id, b.id, from, to, named)) return '';
  const free = portCandidate({ ...s.design, links: [] }, -1, a.id, b.id, from, to, named);
  if (!free) return portGeometryReason(a, b, from, to);
  if (s.design.links.length >= LIMIT)
    return 'The scene has reached its connection limit. Remove a connection before adding another.';
  const pair = s.design.links.some(
    (link) =>
      (link.from === a.id && link.to === b.id) ||
      (link.from === b.id &&
        link.to === a.id &&
        !(link.type === 'wire' && (a.kind === 'tickRegister' || b.kind === 'tickRegister'))),
  );
  if (pair) return 'These parts already have a connection. Select that connection below to inspect or remove it.';
  if (portCandidate(s.design, -1, a.id, b.id, from, to, named))
    return 'The mission allowance for this connector is used up. Remove a connection of this type or choose another design.';
  return (
    portOccupancyReason(s.design, free) ??
    'An existing connection reserves this endpoint. Inspect its connections and free the endpoint before retrying.'
  );
}
