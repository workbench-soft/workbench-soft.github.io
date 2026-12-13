import { partPorts } from '../shared/machine-ports.ts';
import { connectPart } from './connection-actions.ts';
import { inspector } from './inspector.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { revealPanel } from './panel-ui.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { portPoint } from './port-authoring-geometry.ts';
import { choosePort } from './port-authoring-state.ts';
import { compatiblePortTargets } from './port-authoring-targets.ts';
import { selectOnly } from './selection-state.ts';
import type { EditorState } from './state.ts';
import { hit } from './viewport.ts';

type Point = { x: number; y: number };

export function touchConnect(s: EditorState, point: Point) {
  const near = ({ x, y }: Point) => Math.hypot(x - point.x, y - point.y) * s.scale <= 22;
  const reveal = (id: string) => {
    inspector(s);
    revealPanel('inspector');
    const field = document.getElementById(id);
    if (!field) return;
    openContainingDetails(field);
    field.focus();
  };
  if (!s.firstLink) {
    const part = hit(s, point.x, point.y);
    if (!part) return false;
    const ports = partPorts(part.kind).filter(
      (port) =>
        near(portPoint(part, port.id)) &&
        s.design.parts.some((other) => portCandidate(s.design, s.level, part.id, other.id, port.id)),
    );
    if (!ports.length) return false;
    selectOnly(s, part.id);
    if (ports.length === 1) {
      choosePort(s, ports[0].id);
      connectPart(s, part.id);
      inspector(s);
    } else reveal('connection-port');
    return true;
  }
  const part = hit(s, point.x, point.y);
  const candidates = compatiblePortTargets(s).filter((target) => {
    const found = s.current.get(target.partId);
    return found && (target.partId === part?.id || near(portPoint(found, target.portId)));
  });
  if (candidates.length > 1) reveal('connection-target');
  else if (candidates.length === 1) {
    const { partId, portId } = candidates[0];
    selectOnly(s, partId);
    choosePort(s, portId);
    connectPart(s, partId);
    inspector(s);
  }
  // A miss or a tap on the staged source leaves that source available.
  return true;
}
