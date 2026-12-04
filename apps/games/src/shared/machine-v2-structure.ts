import { PARTS } from './machine.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import type { V2Build } from './machine-v2-build.ts';

export function v2StructureIssue(build: V2Build): string | undefined {
  const issue = authoredMissionIssue(build.puzzle);
  if (issue) return issue;
  const parts = [...build.puzzle.level.parts, ...build.puzzle.solution];
  const byRef = new Map(
    parts.map((part) => [part.id.startsWith('solution-') ? 'role-' + part.id.slice(9) : part.id, part]),
  );
  for (const edge of build.edges) {
    const from = byRef.get(edge.from);
    const to = byRef.get(edge.to);
    if (!from || !to) return 'unknown fragment port';
    if (edge.channel !== 'gear' && edge.channel !== 'belt') continue;
    const distance = Math.hypot(from.x - to.x, from.y - to.y);
    const radii = (PARTS[from.kind].w + PARTS[to.kind].w) / 2;
    // Keep a three-pixel margin inside the engine's five-pixel gear tolerance.
    if (edge.channel === 'gear' ? Math.abs(distance - radii) > 2 : distance < radii + 9 || distance > 476)
      return 'insufficient connection clearance';
  }
  return undefined;
}
