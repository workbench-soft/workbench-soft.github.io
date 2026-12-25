import { PARTS, type Blueprint, type Link, type Part } from './machine.ts';
import { partDistance } from './machine-space.ts';
import { AIR_FAN_OUT, MAX_HOSE_LENGTH } from './machine-pneumatic-profile.ts';
import RUN_ISSUE from '../kinetic/i18n/text/run-issue/en.ts';

function output(part: Part) {
  const role = PARTS[part.kind].pneumatic?.role;
  return role === 'source' || role === 'valve';
}
function input(part: Part) {
  const role = PARTS[part.kind].pneumatic?.role;
  return role === 'valve' || role === 'cylinder';
}
function cyclic(from: string, to: string, hoses: Link[]) {
  const queue = [to];
  const seen = new Set<string>();
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    if (id === from) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const hose of hoses) if (hose.from === id) queue.push(hose.to);
  }
  return false;
}

export function makeHose(a: Part, b: Part, links: Link[], budget: number, id: string): Link | undefined {
  const pair = output(a) && input(b) ? [a, b] : output(b) && input(a) ? [b, a] : undefined;
  if (!pair || a.id === b.id) return;
  const [from, to] = pair;
  const hoses = links.filter((link) => link.type === 'hose');
  const length = Math.max(12, partDistance(a, b));
  if (length > MAX_HOSE_LENGTH || hoses.length >= budget || hoses.some((link) => link.to === to.id)) return;
  if (hoses.filter((link) => link.from === from.id).length >= AIR_FAN_OUT || cyclic(from.id, to.id, hoses)) return;
  return { id, type: 'hose', from: from.id, to: to.id, length };
}

export function pneumaticRunIssue(design: Blueprint, budget: number): string | undefined {
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const accepted: Link[] = [];
  for (const hose of design.links.filter((link) => link.type === 'hose')) {
    const a = parts.get(hose.from);
    const b = parts.get(hose.to);
    const valid = a && b && makeHose(a, b, accepted, budget, hose.id);
    if (
      !valid ||
      valid.from !== hose.from ||
      !Number.isFinite(hose.length) ||
      hose.length < 12 ||
      hose.length > MAX_HOSE_LENGTH
    )
      return RUN_ISSUE.airHoses;
    accepted.push(hose);
  }
}
