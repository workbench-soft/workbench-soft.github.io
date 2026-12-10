import { PARTS, type Part } from '../shared/machine.ts';
import { partPorts } from '../shared/machine-ports.ts';
import { isHoist } from '../shared/machine-hoist-rules.ts';
import { isRopeAnchor, loosePayload } from '../shared/machine-rope-rules.ts';
import { transmissionType } from '../shared/machine-transmission-rules.ts';
import { weldPair } from '../shared/machine-weld-rules.ts';
import { portRange } from './port-authoring-geometry.ts';
import { portDirection, portName } from './port-authoring-labels.ts';
import { fill } from './i18n/define.ts';
import { portReasonsCopy } from './port-reasons-copy.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import type { PortId } from './port-authoring-state.ts';

export function portGeometryReason(a: Part, b: Part, aPort: PortId | '', bPort: PortId | '') {
  const copy = portReasonsCopy();
  const first = partPorts(a.kind).find((port) => port.id === aPort);
  const second = partPorts(b.kind).find((port) => port.id === bPort);
  if (first && second && first.channel !== second.channel)
    return fill(copy.channelMismatch, { first: portName(first.id), second: portName(second.id) });
  if (
    first &&
    second &&
    ['input', 'output', 'anchor', 'load'].includes(first.direction) &&
    first.direction === second.direction
  )
    return copy.sameDirection;
  const automatic = portCandidate({ parts: [a, b], links: [] }, -1, a.id, b.id);
  if (automatic)
    return fill(copy.automaticPair, {
      pair: portName(automatic.ports.from.portId) + portDirection(automatic.link) + portName(automatic.ports.to.portId),
    });
  const specA = PARTS[a.kind],
    specB = PARTS[b.kind];
  if (isHoist(a) || isHoist(b)) {
    if (!loosePayload(isHoist(a) ? b : a)) return copy.hoistLoad;
    return fill(copy.moveLoad, { rule: portRange(a, b, aPort, bPort).rule });
  }
  if (specA.weldMount || specB.weldMount)
    return weldPair(a, b) ? fill(copy.moveLoad, { rule: portRange(a, b).rule }) : copy.mountLoad;
  if (isRopeAnchor(a) || isRopeAnchor(b)) {
    if (!loosePayload(isRopeAnchor(a) ? b : a)) return copy.anchorLoad;
    return fill(copy.moveLoad, { rule: portRange(a, b).rule });
  }
  if (transmissionType(a, b)) return fill(copy.driveSpacing, { rule: portRange(a, b).rule });
  if (specA.transmission || specB.transmission || specA.rack || specB.rack) return copy.driveMatch;
  if (specA.pneumatic && specB.pneumatic) return fill(copy.airPorts, { rule: portRange(a, b).rule });
  if (specA.signal || specB.signal) return copy.signalPorts;
  if (specA.fixed && specB.fixed) return copy.bothFixed;
  return copy.suspension;
}
