import { AUTHORED, authoredId } from './machine-authored.ts';
import { PARTS, type Kind } from './machine.ts';

export const CATALOG_COVERAGE_VERSION = 1;

export type MechanismExample = Readonly<{
  missionId: number;
  role: 'locked' | 'solution';
}>;

// Keep this reference index out of the interactive catalogue: it reads
// authored solution recipes, not just public mission metadata.
export function catalogExampleCoverage() {
  const examples = new Map<Kind, MechanismExample[]>();
  for (const kind of Object.keys(PARTS) as Kind[]) examples.set(kind, []);
  for (const [index, puzzle] of AUTHORED.entries()) {
    const missionId = authoredId(index);
    const locked = new Set(puzzle.level.parts.map((part) => part.kind));
    const solution = new Set(puzzle.solution.map((part) => part.kind));
    for (const kind of locked) examples.get(kind)!.push({ missionId, role: 'locked' });
    for (const kind of solution) examples.get(kind)!.push({ missionId, role: 'solution' });
  }
  const entries = Array.from(examples, ([kind, missions]) => ({ kind, missions }));
  return {
    schemaVersion: CATALOG_COVERAGE_VERSION,
    entries,
    missing: entries.filter(({ missions }) => !missions.length).map(({ kind }) => kind),
  };
}
