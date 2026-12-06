import type { Authored } from './machine-puzzle-builder.ts';
import { hashMissionRules } from './machine-mission-rule-digest.ts';

export const MISSION_CONTRACT_VERSION = 1;

// A public rules identity must never import a reference solution corpus.
export async function missionRevision(puzzle: Authored): Promise<string> {
  return hashMissionRules(puzzle.level);
}
