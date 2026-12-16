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
  portName,
  portPartName,
} from './port-authoring-labels.ts';
import { fill } from './i18n/define.ts';
import { portLabelsCopy } from './port-labels-copy.ts';
import { selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';
import { portProblem } from './port-authoring-problem.ts';
import { portSnap } from './port-authoring-snap.ts';
import { transmissionType } from '../shared/machine-transmission-rules.ts';
import { selectionCount } from './selection-state.ts';

export function portAuthoringModel(
  s: PortContext & { scale?: number; selectedIds?: Set<string> },
  unavailable: string,
) {
  const copy = portLabelsCopy();
  const part = s.design.parts.find((item) => item.id === s.selected);
  const first = s.design.parts.find((item) => item.id === s.firstLink);
  const chosen = selectedPort(s),
    source = sourcePort(s);
  const targets = first ? compatiblePortTargets(s) : [];
  const candidate = first && part && portCandidate(s.design, s.level, first.id, part.id, source, chosen);
  const range =
    first && part && first.id !== part.id ? portRange(first, part, source, chosen, s.design.space) : undefined;
  const direction = candidate
    ? portName(candidate.ports.from.portId) + portDirection(candidate.link) + portName(candidate.ports.to.portId) + '. '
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
      ? portPartName(first, s.design.parts.indexOf(first)) + ' · ' + (source ? portName(source) : copy.automatic)
      : '',
    preview: range
      ? fill(copy.distance, { direction, distance: portDistance(range.distance), rule: range.rule })
      : copy.choosePort,
    reason:
      unavailable ||
      (first && part && first.id !== part.id ? portProblem(s) : '') ||
      (first && !targets.length ? copy.noTargets : ''),
    canSnap: !unavailable && !!portSnap(s),
    snapRelevant: !!first && !!part && ['gear', 'rack'].includes(transmissionType(first, part) ?? ''),
  };
}

export type PortAuthoringModel = ReturnType<typeof portAuthoringModel>;
