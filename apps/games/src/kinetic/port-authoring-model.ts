import { partPorts } from '../shared/machine-ports.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { portUseCount } from './port-authoring-occupancy.ts';
import { compatiblePortTargets } from './port-authoring-targets.ts';
import { portRange } from './port-authoring-geometry.ts';
import {
  portChoiceLabel,
  portDirection,
  portDistance,
  portKey,
  portPartName,
  PORT_NAMES,
} from './port-authoring-labels.ts';
import { selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';
import { portProblem } from './port-authoring-problem.ts';
import { portSnap } from './port-authoring-snap.ts';
import { transmissionType } from '../shared/machine-transmission-rules.ts';
import { selectionCount } from './selection-state.ts';

export function portAuthoringModel(
  s: PortContext & { scale?: number; selectedIds?: Set<string> },
  unavailable: string,
) {
  const part = s.design.parts.find((item) => item.id === s.selected);
  const first = s.design.parts.find((item) => item.id === s.firstLink);
  const chosen = selectedPort(s),
    source = sourcePort(s);
  const targets = first ? compatiblePortTargets(s) : [];
  const candidate = first && part && portCandidate(s.design, s.level, first.id, part.id, source, chosen);
  const range = first && part && first.id !== part.id ? portRange(first, part, source, chosen) : undefined;
  const direction = candidate
    ? PORT_NAMES[candidate.ports.from.portId] +
      portDirection(candidate.link) +
      PORT_NAMES[candidate.ports.to.portId] +
      '. '
    : '';
  return {
    hasPart: !!part,
    enabled: !!part && selectionCount(s) <= 1,
    started: !!first,
    selected: chosen,
    ports: part
      ? partPorts(part.kind).map((port) => ({
          id: port.id,
          label: portChoiceLabel(port, portUseCount(s.design, { partId: part.id, portId: port.id })),
        }))
      : [],
    targets: targets.map(({ id, label }) => ({ id, label })),
    destination: chosen ? (targets.find((target) => target.id === portKey(s.selected, chosen))?.id ?? '') : '',
    source: first
      ? portPartName(first, s.design.parts.indexOf(first)) +
        ' · ' +
        (source ? PORT_NAMES[source] : 'Automatic connection')
      : '',
    preview: range
      ? direction + 'Distance ' + portDistance(range.distance) + ' px. ' + range.rule
      : 'Choose a port, then start a connection. Automatic keeps the existing connector choice.',
    reason:
      unavailable ||
      (first && part && first.id !== part.id ? portProblem(s) : '') ||
      (first && !targets.length
        ? 'No compatible destinations in this scene. Choose another source port, add a matching part, or adjust its spacing.'
        : ''),
    canSnap: !unavailable && !!portSnap(s),
    snapRelevant: !!first && !!part && ['gear', 'rack'].includes(transmissionType(first, part) ?? ''),
  };
}

export type PortAuthoringModel = ReturnType<typeof portAuthoringModel>;
