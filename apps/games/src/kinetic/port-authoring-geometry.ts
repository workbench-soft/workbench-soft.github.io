import { PARTS, type Part } from '../shared/machine.ts';
import { hoistPort, isHoist } from '../shared/machine-hoist-rules.ts';
import { MAX_BELT_LENGTH, transmissionType } from '../shared/machine-transmission-rules.ts';
import { rackPose } from '../shared/machine-rack-rules.ts';
import { MAX_HOSE_LENGTH } from '../shared/machine-pneumatic-profile.ts';
import { isRopeAnchor } from '../shared/machine-rope-rules.ts';
import type { Space } from '../shared/machine-space.ts';
import { wireDirection } from '../shared/machine-wires.ts';
import { portDistance, portName } from './port-authoring-labels.ts';
import { fill } from './i18n/define.ts';
import { portLabelsCopy } from './port-labels-copy.ts';
import type { PortId } from './port-authoring-state.ts';

export function portPoint(part: Part, port: PortId | '') {
  return port === 'hoistLeft' || port === 'hoistRight' ? hoistPort(part, port) : { x: part.x, y: part.y };
}

export function portRange(a: Part, b: Part, aPort: PortId | '' = '', bPort: PortId | '' = '', space?: Space) {
  const copy = portLabelsCopy();
  const hoist = isHoist(a) ? a : isHoist(b) ? b : undefined;
  if (hoist) {
    const load = hoist === a ? b : a;
    const chosen = hoist === a ? aPort : bPort;
    const side =
      chosen === 'hoistLeft' || chosen === 'hoistRight' ? chosen : load.x < hoist.x ? 'hoistLeft' : 'hoistRight';
    const point = hoistPort(hoist, side);
    return {
      distance: Math.hypot(load.x - point.x, load.y - point.y),
      rule: fill(copy.hoistRange, { port: portName(side) }),
    };
  }
  const type = transmissionType(a, b);
  const dz = type && space === 'spatial' ? (a.z ?? 0) - (b.z ?? 0) : 0;
  const distance = dz ? Math.hypot(a.x - b.x, a.y - b.y, dz) : Math.hypot(a.x - b.x, a.y - b.y);
  const sum = (PARTS[a.kind].w + PARTS[b.kind].w) / 2;
  if (type === 'gear')
    return { distance, rule: fill(copy.gearRange, { min: portDistance(sum - 5), max: portDistance(sum + 5) }) };
  if (type === 'belt')
    return { distance, rule: fill(copy.beltRange, { min: portDistance(sum + 5), max: MAX_BELT_LENGTH }) };
  const rack = rackPose(a, b);
  if (rack) {
    const spec = PARTS[rack.rack.kind];
    const reach = spec.w / 2 - (spec.slide?.travel ?? 0) - 5;
    const normal = (spec.h + PARTS[rack.pinion.kind].w) / 2;
    return {
      distance,
      rule: fill(copy.rackRange, { reach: portDistance(reach), spacing: portDistance(normal) }),
    };
  }
  if (PARTS[a.kind].pneumatic && PARTS[b.kind].pneumatic)
    return { distance, rule: fill(copy.airRange, { max: MAX_HOSE_LENGTH }) };
  if (wireDirection(a, b)) return { distance, rule: copy.wireRange };
  if (isRopeAnchor(a) || isRopeAnchor(b)) return { distance, rule: copy.ropeRange };
  if (PARTS[a.kind].weldMount || PARTS[b.kind].weldMount) {
    const x = PARTS[a.kind],
      y = PARTS[b.kind];
    const reach = (Math.hypot(x.w, x.h) + Math.hypot(y.w, y.h)) / 2 + 12;
    return { distance, rule: fill(copy.weldRange, { reach: portDistance(reach) }) };
  }
  return {
    distance,
    rule: PARTS[a.kind].signal || PARTS[b.kind].signal ? copy.wireRange : copy.springRange,
  };
}
