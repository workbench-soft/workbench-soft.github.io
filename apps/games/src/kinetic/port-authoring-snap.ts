import { locked } from '../shared/machine-levels.ts';
import { snapMechanical } from './mechanical-snap.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { selectedPort, sourcePort, type PortContext } from './port-authoring-state.ts';

export function portSnap(s: PortContext & { scale?: number }) {
  const anchor = s.design.parts.find((part) => part.id === s.firstLink);
  const base = s.design.parts.find((part) => part.id === s.selected);
  if (!anchor || !base || anchor.id === base.id || locked(base.id)) return;
  const snapped = snapMechanical(base, [anchor], 0, s.scale ?? 1);
  if (snapped.target !== anchor.id || (base.x === snapped.x && base.y === snapped.y)) return;
  const part = { ...base, x: snapped.x, y: snapped.y };
  const design = { ...s.design, parts: s.design.parts.map((item) => (item.id === part.id ? part : item)) };
  if (!portCandidate(design, s.level, anchor.id, part.id, sourcePort(s), selectedPort(s))) return;
  return { base, part };
}
