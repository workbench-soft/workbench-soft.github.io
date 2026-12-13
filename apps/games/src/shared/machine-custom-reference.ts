import type { Blueprint, Link, Part } from './machine.ts';
import type { ReferenceWire } from './machine-puzzle-builder.ts';
import { copyPart } from './machine-part-settings.ts';
import { objectiveError } from './machine-custom-goals.ts';
import { connectionUse, customConnectionBudget, customLinks } from './machine-custom-connections.ts';

const wireOf = (link: Link, ids: ReadonlyMap<string, string>): ReferenceWire => {
  const [from, to] = [ids.get(link.from) ?? '', ids.get(link.to) ?? ''];
  return link.targetPort ? [from, to, link.targetPort] : [from, to];
};

// Splits a captured workshop into locked starting parts and the reference, with generated IDs.
// Captured links become reference endpoint pairs; a rebuilt type must match the captured one.
export function splitCustomDesign(design: Blueprint, locked: ReadonlySet<string>, budget?: unknown) {
  const initial: Part[] = [];
  const solution: Part[] = [];
  const ids = new Map<string, string>();
  for (const [index, part] of design.parts.entries()) {
    const fixed = locked.has(part.id);
    const id = (fixed ? 'challenge-' : 'solution-') + index;
    ids.set(part.id, id);
    (fixed ? initial : solution).push({ ...copyPart(part), id });
  }
  const solutionWires = design.links.map((link) => wireOf(link, ids));
  const links = customLinks([...initial, ...solution], solutionWires);
  if (links.some((link, index) => link.type !== design.links[index]!.type)) throw objectiveError('connection');
  const connections = customConnectionBudget(connectionUse(links), budget);
  return { initial, solution, ids, connections, reference: solutionWires.length ? { solutionWires } : {} };
}
