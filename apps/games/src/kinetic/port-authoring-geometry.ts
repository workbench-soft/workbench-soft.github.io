import { PARTS, type Part } from '../shared/machine.ts';
import { hoistPort, isHoist } from '../shared/machine-hoist-rules.ts';
import { transmissionType } from '../shared/machine-transmission-rules.ts';
import { rackPose } from '../shared/machine-rack-rules.ts';
import { MAX_HOSE_LENGTH } from '../shared/machine-pneumatic-profile.ts';
import { isRopeAnchor } from '../shared/machine-rope-rules.ts';
import { wireDirection } from '../shared/machine-wires.ts';
import { portDistance, PORT_NAMES } from './port-authoring-labels.ts';
import type { PortId } from './port-authoring-state.ts';

export function portPoint(part: Part, port: PortId | '') {
  return port === 'hoistLeft' || port === 'hoistRight' ? hoistPort(part, port) : { x: part.x, y: part.y };
}

export function portRange(a: Part, b: Part, aPort: PortId | '' = '', bPort: PortId | '' = '') {
  const hoist = isHoist(a) ? a : isHoist(b) ? b : undefined;
  if (hoist) {
    const load = hoist === a ? b : a;
    const chosen = hoist === a ? aPort : bPort;
    const side =
      chosen === 'hoistLeft' || chosen === 'hoistRight' ? chosen : load.x < hoist.x ? 'hoistLeft' : 'hoistRight';
    const point = hoistPort(hoist, side);
    return {
      distance: Math.hypot(load.x - point.x, load.y - point.y),
      rule: PORT_NAMES[side] + ': load at least 40 px below, within 32 px horizontally; rope 40–480 px.',
    };
  }
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  const type = transmissionType(a, b);
  const sum = (PARTS[a.kind].w + PARTS[b.kind].w) / 2;
  if (type === 'gear')
    return { distance, rule: 'Gear centres: ' + portDistance(sum - 5) + '–' + portDistance(sum + 5) + ' px.' };
  if (type === 'belt') return { distance, rule: 'Pulley centres: ' + portDistance(sum + 5) + '–480 px.' };
  const rack = rackPose(a, b);
  if (rack) {
    const spec = PARTS[rack.rack.kind];
    const reach = spec.w / 2 - (spec.slide?.travel ?? 0) - 5;
    const normal = (spec.h + PARTS[rack.pinion.kind].w) / 2;
    return {
      distance,
      rule:
        'Rack: within ' +
        portDistance(reach) +
        ' px along its axis; tooth spacing ' +
        portDistance(normal) +
        ' ± 5 px.',
    };
  }
  if (PARTS[a.kind].pneumatic && PARTS[b.kind].pneumatic)
    return { distance, rule: 'Air hose: at most ' + MAX_HOSE_LENGTH + ' px; AIR OUT to AIR IN.' };
  if (wireDirection(a, b)) return { distance, rule: 'Signal wire: OUT to IN; no distance limit.' };
  if (isRopeAnchor(a) || isRopeAnchor(b)) return { distance, rule: 'Rope: 40–480 px between anchor and movable load.' };
  if (PARTS[a.kind].weldMount || PARTS[b.kind].weldMount) {
    const x = PARTS[a.kind],
      y = PARTS[b.kind];
    const reach = (Math.hypot(x.w, x.h) + Math.hypot(y.w, y.h)) / 2 + 12;
    return { distance, rule: 'Rigid joint: 12–' + portDistance(reach) + ' px between mount and movable load.' };
  }
  return {
    distance,
    rule:
      PARTS[a.kind].signal || PARTS[b.kind].signal
        ? 'Signal wire: OUT to IN; no distance limit.'
        : 'Spring: no distance limit; rest length is at least 12 px.',
  };
}
