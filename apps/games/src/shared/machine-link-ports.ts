import type { Blueprint, Link, Part } from './machine.ts';
import { partPorts, type PartPort } from './machine-ports.ts';
import { hasSpringAnchor } from './machine-spring-ports.ts';
import { validSpringEndpoints } from './machine-spring-rules.ts';

export type PortRef = Readonly<{ partId: string; portId: PartPort['id'] }>;
export type ResolvedLinkPorts = Readonly<{ linkId: string; from: PortRef; to: PortRef }>;

type Parts = ReadonlyMap<string, Part>;

function portRef(part: Part, id: PortRef['portId'], channel: PartPort['channel']): PortRef | undefined {
  if (!partPorts(part.kind).some((port) => port.id === id && port.channel === channel)) return;
  return { partId: part.id, portId: id };
}

// Resolve implicit endpoints without mutating the saved link. Geometry,
// cycles, budgets and capacity across multiple links are separate checks.
export function resolveLinkPorts(link: Link, parts: Parts): ResolvedLinkPorts | undefined {
  const a = parts.get(link.from);
  const b = parts.get(link.to);
  if (!a || !b || a.id === b.id) return;
  const pair = (fromId: PortRef['portId'], toId: PortRef['portId'], channel: PartPort['channel']) => {
    const from = portRef(a, fromId, channel);
    const to = portRef(b, toId, channel);
    return from && to ? { linkId: link.id, from, to } : undefined;
  };
  switch (link.type) {
    case 'hose':
      return pair('air-out', 'air-in', 'pneumatic');
    case 'wire':
      return pair('signal-out', link.targetPort ?? 'signal-in', 'wire');
    case 'gear':
    case 'belt':
      return pair('axle', 'axle', link.type);
    case 'weld':
      return pair('weld-mount', 'weld-load', 'weld') ?? pair('weld-load', 'weld-mount', 'weld');
    case 'rack':
      return pair('axle', 'rack', 'gear') ?? pair('rack', 'axle', 'gear');
    case 'rope':
      return pair('rope-anchor', 'rope-load', 'rope') ?? pair('rope-load', 'rope-anchor', 'rope');
    case 'hoistLeft':
    case 'hoistRight':
      return pair(link.type, 'rope-load', 'rope');
    case undefined:
      if (!validSpringEndpoints(a, b)) return;
      return pair(
        hasSpringAnchor(a.kind) ? 'spring-anchor' : 'spring',
        hasSpringAnchor(b.kind) ? 'spring-anchor' : 'spring',
        'spring',
      );
  }
}

export function resolveBlueprintPorts(design: Blueprint) {
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const resolved: ResolvedLinkPorts[] = [];
  const unresolved: string[] = [];
  for (const link of design.links) {
    const ports = resolveLinkPorts(link, parts);
    if (ports) resolved.push(ports);
    else unresolved.push(link.id);
  }
  return { resolved, unresolved };
}
