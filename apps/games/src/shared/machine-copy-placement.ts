import { isPart, type Blueprint, type Part } from './machine.ts';
import { constructionBlocker } from './machine-construction-blocker.ts';
import { shapedSpec } from './machine-part-shape.ts';

const DIRECTIONS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
] as const;

function copySpan(parts: readonly Part[]) {
  const radius = Math.max(
    ...parts.map((part) => {
      const spec = shapedSpec(part);
      return Math.hypot(spec.w, spec.h) / 2;
    }),
  );
  return Math.max(
    24,
    Math.ceil(Math.max(...parts.map((part) => part.x)) - Math.min(...parts.map((part) => part.x)) + radius * 2) + 12,
    Math.ceil(Math.max(...parts.map((part) => part.y)) - Math.min(...parts.map((part) => part.y)) + radius * 2) + 12,
  );
}

/** Candidate parts already have fresh IDs. Never mutate a scene or deform a copied fragment. */
export function clearCopyParts(design: Blueprint, parts: Part[]): Part[] | undefined {
  if (!parts.length || parts.some((part) => constructionBlocker({ ...design, parts }, [part]))) return;
  const clear = (candidate: Part[]) => candidate.every(isPart) && !constructionBlocker(design, candidate);
  if (clear(parts)) return parts;
  const span = copySpan(parts);
  // Try a compact translation before larger escapes; only on explicit Copy/Paste actions.
  for (const distance of [Math.max(16, Math.ceil(span / 4)), span, span * 2]) {
    for (const [dx, dy] of DIRECTIONS) {
      const candidate = parts.map((part) => ({ ...part, x: part.x + dx * distance, y: part.y + dy * distance }));
      if (clear(candidate)) return candidate;
    }
  }
}
