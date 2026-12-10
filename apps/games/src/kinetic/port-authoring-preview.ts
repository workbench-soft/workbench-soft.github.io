import type { Blueprint } from '../shared/machine.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { compatiblePortTargets } from './port-authoring-targets.ts';
import { portPoint } from './port-authoring-geometry.ts';
import { portDirection, portName } from './port-authoring-labels.ts';
import { portLabelsCopy } from './port-labels-copy.ts';
import { selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';

function preview(s: PortContext) {
  const copy = portLabelsCopy();
  const parts = new Map(s.design.parts.map((part) => [part.id, part]));
  const first = parts.get(s.firstLink),
    second = parts.get(s.selected);
  if (!first) return;
  const source = sourcePort(s),
    selected = selectedPort(s);
  const candidate = second && portCandidate(s.design, s.level, first.id, second.id, source, selected);
  const targets = compatiblePortTargets(s).map((target) => ({
    ...portPoint(parts.get(target.partId)!, target.portId),
    id: target.id,
  }));
  const fromRef = candidate?.ports.from,
    toRef = candidate?.ports.to;
  const sourceRef = fromRef?.partId === first.id ? fromRef : toRef;
  return {
    source: portPoint(first, sourceRef?.portId ?? source),
    targets,
    line:
      second && first.id !== second.id
        ? {
            from: fromRef ? portPoint(parts.get(fromRef.partId)!, fromRef.portId) : portPoint(first, source),
            to: toRef ? portPoint(parts.get(toRef.partId)!, toRef.portId) : portPoint(second, selected),
            valid: !!candidate,
            directed: !!candidate && portDirection(candidate.link).includes('→'),
            fromLabel: fromRef ? portName(fromRef.portId) : source ? portName(source) : copy.firstPart,
            toLabel: toRef ? portName(toRef.portId) : selected ? portName(selected) : copy.selectedPart,
          }
        : undefined,
  };
}

const cache = new WeakMap<Blueprint, { key: string; value: ReturnType<typeof preview> }>();
export function portPreview(s: PortContext) {
  const key = JSON.stringify([s.level, s.firstLink, s.selected, sourcePort(s), selectedPort(s)]);
  const cached = cache.get(s.design);
  if (cached?.key === key) return cached.value;
  const value = preview(s);
  cache.set(s.design, { key, value });
  return value;
}
