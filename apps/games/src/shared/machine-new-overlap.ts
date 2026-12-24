import type { Blueprint, Part } from './machine.ts';
import { constructionBlocker } from './machine-construction-blocker.ts';

/** The part that a finished edit would push another part into. Overlaps that were there before may stay. */
export function newOverlap(before: Blueprint, after: Blueprint): Part | undefined {
  const old = new Map(before.parts.map((part) => [part.id, part]));
  const overlap = (a: Part, b: Part) => constructionBlocker({ space: after.space, parts: [b] }, [a]);
  for (const [index, part] of after.parts.entries()) {
    const was = old.get(part.id);
    for (const other of after.parts.slice(index + 1)) {
      const otherWas = old.get(other.id);
      if ((was === part && otherWas === other) || !overlap(part, other)) continue;
      if (!was || !otherWas || !overlap(was, otherWas)) return other;
    }
  }
}
