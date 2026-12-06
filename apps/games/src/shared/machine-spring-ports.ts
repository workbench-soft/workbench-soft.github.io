import { LIMIT, PARTS, type Kind } from './machine.ts';

export type SpringPort = Readonly<{
  id: 'spring-anchor' | 'spring';
  channel: 'spring';
  direction: 'bidirectional';
  capacity: number;
}>;

export function hasSpringAnchor(kind: Kind): boolean {
  return !!PARTS[kind].spring;
}

// Generic legacy spring links attach at the centre of a body. Port presence
// does not override editor routing, fixed-body restrictions or mission budgets.
export function springPort(kind: Kind): SpringPort {
  return hasSpringAnchor(kind)
    ? { id: 'spring-anchor', channel: 'spring', direction: 'bidirectional', capacity: 1 }
    : { id: 'spring', channel: 'spring', direction: 'bidirectional', capacity: LIMIT };
}
