import type { Space } from './machine-space.ts';
import { chooseWireRole, validNamedPort } from './machine-wire-roles.ts';
import { closesCombinationalCycle } from './machine-circuit-validation.ts';
import { LIMIT, PARTS, type Link, type Part } from './machine.ts';
import { isTransmission, transmissionLink, transmissionType } from './machine-transmission-rules.ts';
import { hasSignalOutput, signalInputCapacity, SIGNAL_FAN_OUT } from './machine-ports.ts';
import { isHoist, isHoistType, makeHoistLink } from './machine-hoist-rules.ts';
import { makeRope, isRopeAnchor } from './machine-rope-rules.ts';
import { makeWeldLink } from './machine-weld-rules.ts';
import { makeSpringLink } from './machine-spring-rules.ts';
import {
  hoseBudget,
  ropeBudget,
  springBudget,
  wireBudget,
  transmissionBudget,
  weldBudget,
} from './machine-inventory.ts';
import { makeHose } from './machine-pneumatic-rules.ts';

export function wireDirection(a: Part, b: Part): [Part, Part] | undefined {
  if (hasSignalOutput(a.kind) && signalInputCapacity(b.kind)) return [a, b];
  if (hasSignalOutput(b.kind) && signalInputCapacity(a.kind)) return [b, a];
  return undefined;
}

export function canConnect(links: Link[], level: number) {
  return (
    links.length < LIMIT &&
    (links.filter((l) => l.type === 'wire').length < wireBudget(level) ||
      links.filter((l) => l.type === 'hose').length < hoseBudget(level) ||
      links.filter((l) => !l.type).length < springBudget(level) ||
      links.filter((l) => l.type === 'weld').length < weldBudget(level) ||
      links.filter(isTransmission).length < transmissionBudget(level) ||
      links.filter((l) => l.type === 'rope' || isHoistType(l.type)).length < ropeBudget(level))
  );
}

export function makeConnection(
  a: Part,
  b: Part,
  links: Link[],
  level: number,
  id: string,
  parts: readonly Part[] = [a, b],
  targetPort?: Link['targetPort'],
  space?: Space,
): Link | undefined {
  if (!validNamedPort('wire', targetPort) || a.id === b.id || !canConnect(links, level)) return undefined;
  const feedbackPair = a.kind === 'tickRegister' || b.kind === 'tickRegister';
  if (
    links.some(
      (l) =>
        (l.from === a.id && l.to === b.id) ||
        (l.from === b.id && l.to === a.id && !(feedbackPair && l.type === 'wire')),
    )
  )
    return undefined;
  if (targetPort !== undefined && b.kind !== 'setResetLatch' && a.kind !== 'setResetLatch') return undefined;
  if (PARTS[a.kind].pneumatic && PARTS[b.kind].pneumatic) return makeHose(a, b, links, hoseBudget(level), id);
  if (PARTS[a.kind].weldMount || PARTS[b.kind].weldMount)
    return targetPort === undefined ? makeWeldLink(a, b, links, weldBudget(level), id) : undefined;
  const direction = wireDirection(a, b);
  if (isHoist(a) || isHoist(b)) return makeHoistLink(a, b, links, ropeBudget(level), id);
  if (!direction && (isRopeAnchor(a) || isRopeAnchor(b))) return makeRope(a, b, links, ropeBudget(level), id);
  if (PARTS[a.kind].rack || PARTS[b.kind].rack) return transmissionLink(a, b, links, level, id, space);
  if (transmissionType(a, b) || (PARTS[a.kind].transmission && PARTS[b.kind].transmission))
    return transmissionLink(a, b, links, level, id, space);
  if (direction) {
    if (links.filter((l) => l.type === 'wire').length >= wireBudget(level)) return undefined;
    const [from, to] = direction;
    if (links.filter((l) => l.type === 'wire' && l.from === from.id).length >= SIGNAL_FAN_OUT) return undefined;
    const maxInputs = signalInputCapacity(to.kind);
    if (links.filter((l) => l.type === 'wire' && l.to === to.id).length >= maxInputs) return undefined;
    if (links.some((l) => l.type === 'wire' && l.from === from.id && l.to === to.id)) return undefined;
    if (closesCombinationalCycle(from.id, to.id, links, parts)) return undefined;
    const role = chooseWireRole(to, links, targetPort);
    if (role === false) return undefined;
    return { id, from: from.id, to: to.id, length: 0, type: 'wire', ...(role ? { targetPort: role } : {}) };
  }
  if (PARTS[a.kind].signal || PARTS[b.kind].signal || PARTS[a.kind].transmission || PARTS[b.kind].transmission)
    return undefined;
  if (links.filter((l) => !l.type).length >= springBudget(level)) return undefined;
  return makeSpringLink(a, b, links, id);
}
