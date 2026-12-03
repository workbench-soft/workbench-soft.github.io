import { PARTS, type Link, type Part } from './machine.ts';

export const isRopeAnchor = (p: Part) => p.kind === 'ropeAnchor';
export const validRopeLength = (length: number) => Number.isFinite(length) && length >= 40 && length <= 480;

export function ropeEndpoints(a: Part, b: Part): [Part, Part] | undefined {
  const anchor = isRopeAnchor(a) ? a : isRopeAnchor(b) ? b : undefined;
  const payload = anchor === a ? b : a;
  const spec = PARTS[payload.kind];
  if (!anchor || spec.fixed || spec.pivot || spec.slide || spec.signal) return;
  return [anchor, payload];
}

export function validRopePose(a: Part, b: Part, length: number) {
  return !!ropeEndpoints(a, b) && validRopeLength(length) && Math.hypot(a.x - b.x, a.y - b.y) <= length + 1;
}

export function makeRope(a: Part, b: Part, links: Link[], budget: number, id: string): Link | undefined {
  const endpoints = ropeEndpoints(a, b);
  if (!endpoints || a.id === b.id || links.filter((link) => link.type === 'rope').length >= budget) return;
  const [anchor, payload] = endpoints;
  if (links.some((link) => link.type === 'rope' && [link.from, link.to].includes(anchor.id))) return;
  const length = Math.hypot(a.x - b.x, a.y - b.y);
  if (!validRopeLength(length)) return;
  return { id, from: anchor.id, to: payload.id, type: 'rope', length };
}
