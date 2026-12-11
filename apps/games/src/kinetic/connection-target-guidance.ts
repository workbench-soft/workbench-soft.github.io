import type { Blueprint } from '../shared/machine.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { compatiblePortTargets } from './port-authoring-targets.ts';
import { portPoint } from './port-authoring-geometry.ts';
import { portChoiceIdentity, selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';
import { connectionCopy } from './connection-copy.ts';
import { fill } from './i18n/define.ts';

type Marker = { partId: string; x: number; y: number; direct: boolean };

function classify(s: PortContext) {
  const parts = new Map(s.design.parts.map((part) => [part.id, part]));
  const direct = new Set<string>();
  const precise = new Set<string>();
  const markers: Marker[] = [];
  const positions = new Set<string>();
  const source = sourcePort(s);
  for (const target of compatiblePortTargets(s)) {
    const part = parts.get(target.partId);
    if (!part || direct.has(part.id)) continue;
    if (!precise.has(part.id)) {
      const candidate = portCandidate(s.design, s.level, s.firstLink, part.id, source, selectedPort(s, part.id));
      if (candidate) {
        direct.add(part.id);
        markers.push({ partId: part.id, x: part.x, y: part.y, direct: true });
        continue;
      }
      precise.add(part.id);
    }
    const point = portPoint(part, target.portId);
    const key = JSON.stringify([part.id, point.x, point.y]);
    if (positions.has(key)) continue;
    positions.add(key);
    markers.push({ partId: part.id, ...point, direct: false });
  }
  return { direct: direct.size, precise: precise.size, markers };
}

const cache = new WeakMap<Blueprint, { key: string; value: ReturnType<typeof classify> }>();

export function connectionTargetGuidance(s: PortContext) {
  const key = JSON.stringify([s.level, s.firstLink, sourcePort(s), portChoiceIdentity(s)]);
  const previous = cache.get(s.design);
  if (previous?.key === key) return previous.value;
  const value = classify(s);
  cache.set(s.design, { key, value });
  return value;
}

export function connectionTargetNotice(s: PortContext) {
  const { direct, precise } = connectionTargetGuidance(s);
  const t = connectionCopy();
  if (!direct && !precise) return ' ' + t.noTargets;
  return ' ' + fill(precise ? t.readyPorts : t.ready, { n: direct, m: precise });
}
