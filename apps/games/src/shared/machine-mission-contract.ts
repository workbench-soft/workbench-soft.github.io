import { authoredAt } from './machine-authored.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { partSignature } from './machine-part-settings.ts';
import type { Authored } from './machine-puzzle-builder.ts';

export const MISSION_CONTRACT_VERSION = 1;

// Object key ordering is not gameplay. Array order is significant to the
// solver, evidence routes and inventory placement, and must be retained.
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
    const entries = Object.entries(item).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return Object.fromEntries(entries);
  });
}

async function digest(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(canonical(value));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
}

// Text-only changes do not invalidate an otherwise identical physical mission.
export async function missionRevision(puzzle: Authored): Promise<string> {
  const { title: _title, description: _description, hint: _hint, difficulty: _difficulty, ...rules } = puzzle.level;
  return digest({ ...rules, parts: rules.parts.map(partSignature) });
}

export async function referenceMissionContract(id: number, puzzle: Authored) {
  // Capture the recipe before yielding to Web Crypto. A caller must not be
  // able to mix one mission revision with another recipe revision.
  const parts = puzzle.solution.map(partSignature);
  const links = (puzzle.solutionWires ?? []).map((wire) => [...wire]);
  const revision = await missionRevision(puzzle);
  const reference = await digest({ revision, parts, links });
  return {
    schemaVersion: MISSION_CONTRACT_VERSION,
    missionId: id,
    missionRevision: revision,
    referenceRevision: reference,
    solverVersion: REPLAY_ENGINE,
  } as const;
}

export async function authoredMissionContract(id: number) {
  const puzzle = authoredAt(id);
  return puzzle ? referenceMissionContract(id, puzzle) : undefined;
}
