import { PARTS, type Link, type Part } from './machine.ts';
import { partDistance } from './machine-space.ts';
import { hasRopeAnchor, hasRopeLoad } from './machine-cable-ports.ts';

export const isRopeAnchor = (p: Part) => hasRopeAnchor(p.kind);
export const validRopeLength = (length: number) => Number.isFinite(length) && length >= 40 && length <= 480;

export function loosePayload(p: Part) {
  return hasRopeLoad(p.kind);
}

export function ropeEndpoints(a: Part, b: Part): [Part, Part] | undefined {
  // A fixed anchor wins over a loose chain bead; between two beads the first anchors.
  const fixedSecond = isRopeAnchor(b) && !loosePayload(b) && loosePayload(a);
  const anchor = !fixedSecond && isRopeAnchor(a) ? a : isRopeAnchor(b) ? b : undefined;
  const payload = anchor === a ? b : a;
  if (!anchor || !loosePayload(payload)) return;
  return [anchor, payload];
}

export function validRopePose(a: Part, b: Part, length: number) {
  return !!ropeEndpoints(a, b) && validRopeLength(length) && partDistance(a, b) <= length + 1;
}

export function makeRope(
  a: Part,
  b: Part,
  links: Link[],
  budget: number,
  id: string,
  savedLength?: number,
): Link | undefined {
  const endpoints = ropeEndpoints(a, b);
  const used = links.filter((link) => link.type === 'rope' || link.type === 'hoistLeft' || link.type === 'hoistRight');
  if (!endpoints || a.id === b.id || used.length >= budget) return;
  const [anchor, payload] = endpoints;
  const distance = partDistance(a, b);
  const slack = PARTS[anchor.kind].ropeSlack;
  const length = savedLength ?? (slack === undefined ? distance : Math.min(480, distance + slack));
  if (links.some((l) => (l.type === 'hoistLeft' || l.type === 'hoistRight') && l.to === payload.id)) return;
  if (links.some((l) => l.type === 'rope' && (l.from === anchor.id || (l.from === payload.id && l.to === anchor.id))))
    return;
  const pitch = PARTS[anchor.kind].chainLink;
  if (pitch !== undefined && length > pitch) return;
  // History restores the saved maximum length; slack is not a new short rope.
  if (!validRopePose(a, b, length)) return;
  return { id, from: anchor.id, to: payload.id, type: 'rope', length };
}
