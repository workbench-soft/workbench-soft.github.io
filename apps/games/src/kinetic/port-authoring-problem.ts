import { LIMIT, type Link } from '../shared/machine.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { portGeometryReason } from './port-authoring-geometry-reason.ts';
import { portOccupancyReason } from './port-authoring-occupancy.ts';
import { portReasonsCopy } from './port-reasons-copy.ts';
import { selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';

export function portProblem(s: PortContext, target = s.selected, named?: Link['targetPort']) {
  const copy = portReasonsCopy();
  const a = s.design.parts.find((part) => part.id === s.firstLink);
  const b = s.design.parts.find((part) => part.id === target);
  if (!a || !b) return copy.noPart;
  if (a.id === b.id) return copy.samePart;
  const from = sourcePort(s),
    to = named ?? selectedPort(s, target);
  if (portCandidate(s.design, s.level, a.id, b.id, from, to, named)) return '';
  const free = portCandidate({ ...s.design, links: [] }, -1, a.id, b.id, from, to, named);
  if (!free) return portGeometryReason(a, b, from, to);
  if (s.design.links.length >= LIMIT) return copy.linkLimit;
  const pair = s.design.links.some(
    (link) =>
      (link.from === a.id && link.to === b.id) ||
      (link.from === b.id &&
        link.to === a.id &&
        !(link.type === 'wire' && (a.kind === 'tickRegister' || b.kind === 'tickRegister'))),
  );
  if (pair) return copy.pairExists;
  if (portCandidate(s.design, -1, a.id, b.id, from, to, named)) return copy.allowance;
  return portOccupancyReason(s.design, free) ?? copy.reserved;
}
