import { partDistance } from './machine-space.ts';
import { PARTS, type Blueprint, type Link, type Part } from './machine.ts';
import { hasSpringAnchor } from './machine-spring-ports.ts';
import { loosePayload } from './machine-rope-rules.ts';
import RUN_ISSUE from '../kinetic/i18n/text/run-issue/en.ts';

export const DEFAULT_SPRING = { frequency: 3, damping: 0.55 };
export function springProfile(a: Part, b: Part) {
  const anchor = springAnchor(a, b);
  const profile = anchor && PARTS[anchor.kind].spring;
  if (!anchor || !profile) return DEFAULT_SPRING;
  return {
    frequency: anchor.springFrequency ?? profile.frequency,
    damping: anchor.springDamping ?? profile.damping,
  };
}

export function springRestLength(a: Part, b: Part, length: number) {
  const anchor = springAnchor(a, b);
  return Math.max(12, length + (anchor ? (PARTS[anchor.kind].springPreload ?? 0) : 0));
}

function springAnchor(a: Part, b: Part) {
  return hasSpringAnchor(a.kind) ? a : hasSpringAnchor(b.kind) ? b : undefined;
}

export function validSpringEndpoints(a: Part, b: Part) {
  if ([a, b].some((p) => PARTS[p.kind].rack || PARTS[p.kind].weldMount)) return false;
  const anchor = springAnchor(a, b);
  if (anchor) return loosePayload(anchor === a ? b : a);
  return !(PARTS[a.kind].fixed && PARTS[b.kind].fixed);
}

export function makeSpringLink(a: Part, b: Part, links: Link[], id: string): Link | undefined {
  if (!validSpringEndpoints(a, b)) return;
  const anchor = springAnchor(a, b);
  if (anchor && links.some((l) => !l.type && [l.from, l.to].includes(anchor.id))) return;
  return { id, from: a.id, to: b.id, length: Math.max(12, partDistance(a, b)) };
}

export function springRunIssue(design: Blueprint, budget: number): string | undefined {
  const springs = design.links.filter((l) => !l.type);
  if (springs.length > budget) return RUN_ISSUE.excessSprings;
  const parts = new Map(design.parts.map((p) => [p.id, p]));
  const anchors = new Set<string>();
  for (const link of springs) {
    const a = parts.get(link.from);
    const b = parts.get(link.to);
    if (!a || !b || !validSpringEndpoints(a, b)) return RUN_ISSUE.repairSprings;
    const anchor = springAnchor(a, b);
    if (!anchor) continue;
    if (anchors.has(anchor.id)) return RUN_ISSUE.oneSpringPerAnchor;
    anchors.add(anchor.id);
  }
}
