import { LIMIT, PARTS, type Kind } from './machine.ts';

export type CablePortId = 'rope-anchor' | 'rope-load' | 'hoistLeft' | 'hoistRight';
export type CablePort = Readonly<{
  id: CablePortId;
  channel: 'rope';
  direction: 'anchor' | 'load';
  capacity: number;
  offsetX: number;
}>;

export const HOIST_OFFSETS = { hoistLeft: -48, hoistRight: 48 } as const;

export function hasRopeAnchor(kind: Kind): boolean {
  const spec = PARTS[kind];
  return kind === 'ropeAnchor' || !!spec.winch || spec.ropeSlack !== undefined || spec.chainLink !== undefined;
}

export function hasHoistPorts(kind: Kind): boolean {
  return kind === 'liftingBlock' || PARTS[kind].hoistRatio !== undefined;
}

export function hasRopeLoad(kind: Kind): boolean {
  const spec = PARTS[kind];
  return (!spec.fixed && !spec.pivot && !spec.slide && !spec.signal) || !!spec.ropeEnds;
}

export function cablePorts(kind: Kind): readonly CablePort[] {
  if (hasHoistPorts(kind)) {
    return [
      { id: 'hoistLeft', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: HOIST_OFFSETS.hoistLeft },
      { id: 'hoistRight', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: HOIST_OFFSETS.hoistRight },
    ];
  }
  // A chain bead anchors the next bead and hangs from the previous one.
  if (PARTS[kind].chainLink !== undefined) {
    return [
      { id: 'rope-anchor', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: 0 },
      { id: 'rope-load', channel: 'rope', direction: 'load', capacity: 1, offsetX: 0 },
    ];
  }
  if (hasRopeAnchor(kind)) {
    return [{ id: 'rope-anchor', channel: 'rope', direction: 'anchor', capacity: 1, offsetX: 0 }];
  }
  // Ordinary ropes allow multiple anchors per load; a hoist reserves its load.
  // The pair-specific exclusivity and geometry rules remain in link validation.
  if (hasRopeLoad(kind)) {
    return [{ id: 'rope-load', channel: 'rope', direction: 'load', capacity: LIMIT, offsetX: 0 }];
  }
  return [];
}
