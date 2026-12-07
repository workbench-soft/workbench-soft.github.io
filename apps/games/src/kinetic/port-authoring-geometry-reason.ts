import { PARTS, type Part } from '../shared/machine.ts';
import { partPorts } from '../shared/machine-ports.ts';
import { isHoist } from '../shared/machine-hoist-rules.ts';
import { isRopeAnchor, loosePayload } from '../shared/machine-rope-rules.ts';
import { transmissionType } from '../shared/machine-transmission-rules.ts';
import { weldPair } from '../shared/machine-weld-rules.ts';
import { portRange } from './port-authoring-geometry.ts';
import { PORT_NAMES, portDirection } from './port-authoring-labels.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import type { PortId } from './port-authoring-state.ts';

export function portGeometryReason(a: Part, b: Part, aPort: PortId | '', bPort: PortId | '') {
  const first = partPorts(a.kind).find((port) => port.id === aPort);
  const second = partPorts(b.kind).find((port) => port.id === bPort);
  if (first && second && first.channel !== second.channel)
    return (
      PORT_NAMES[first.id] + ' and ' + PORT_NAMES[second.id] + ' use different connector types. Choose matching ports.'
    );
  if (
    first &&
    second &&
    ['input', 'output', 'anchor', 'load'].includes(first.direction) &&
    first.direction === second.direction
  )
    return 'These ports have the same direction. Choose an output with an input, or an anchor with a movable load.';
  const automatic = portCandidate({ parts: [a, b], links: [] }, -1, a.id, b.id);
  if (automatic)
    return (
      'This pair uses ' +
      PORT_NAMES[automatic.ports.from.portId] +
      portDirection(automatic.link) +
      PORT_NAMES[automatic.ports.to.portId] +
      '. Choose the offered ports, or change the parts or spacing.'
    );
  const specA = PARTS[a.kind],
    specB = PARTS[b.kind];
  if (isHoist(a) || isHoist(b)) {
    if (!loosePayload(isHoist(a) ? b : a))
      return 'A hoist needs a movable load. Choose a ball, crate or another loose body.';
    return 'Move the load into range. ' + portRange(a, b, aPort, bPort).rule;
  }
  if (specA.weldMount || specB.weldMount)
    return weldPair(a, b)
      ? 'Move the load into range. ' + portRange(a, b).rule
      : 'A rigid mount needs a movable load. Choose a loose body, not another mount or fixed part.';
  if (isRopeAnchor(a) || isRopeAnchor(b)) {
    if (!loosePayload(isRopeAnchor(a) ? b : a))
      return 'A rope anchor needs a movable load. Choose a loose body, not another anchor.';
    return 'Move the load into range. ' + portRange(a, b).rule;
  }
  if (transmissionType(a, b)) return 'Adjust the drive spacing. ' + portRange(a, b).rule;
  if (specA.transmission || specB.transmission || specA.rack || specB.rack)
    return 'Drive ports must match. Connect a gear to another gear or rack, or a belt pulley to another belt pulley.';
  if (specA.pneumatic && specB.pneumatic)
    return 'Choose AIR OUT and AIR IN, then move the parts within range. ' + portRange(a, b).rule;
  if (specA.signal || specB.signal)
    return 'Signal parts need a Signal OUT and an IN, SET or RESET input. Choose their signal ports and a compatible part.';
  if (specA.fixed && specB.fixed) return 'Both parts are fixed. A spring needs at least one movable body.';
  return 'This suspension port needs a movable load. Choose a loose body and its body spring point.';
}
