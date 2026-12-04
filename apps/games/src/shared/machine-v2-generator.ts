import { v2Seed } from './machine-v2-id.ts';
import { compileV2 } from './machine-v2-compile.ts';
import { v2StructureIssue } from './machine-v2-structure.ts';
import { v2Random } from './machine-v2-sources.ts';
import { v2Fingerprint } from './machine-v2-fingerprint.ts';
import { V2_FRAGMENTS } from './machine-v2-fragments.ts';
import type { V2Puzzle } from './machine-v2-types.ts';

export const V2_MAX_ATTEMPTS = 4;

// Candidate search is pure and bounded. Admission verifies this exact result;
// a runtime CPU timeout never changes a published seed's meaning.
export function generateV2(id: number): V2Puzzle {
  const seed = v2Seed(id);
  let candidate: ReturnType<typeof compileV2> | undefined;
  let attempts = 0;
  let fallback = false;
  for (let attempt = 0; attempt < V2_MAX_ATTEMPTS; attempt++) {
    attempts++;
    const next = compileV2(seed, (v2Random(seed, 0x7100 + attempt) % 17) - 8);
    if (!v2StructureIssue(next.build)) {
      candidate = next;
      break;
    }
  }
  if (!candidate) {
    fallback = true;
    candidate = compileV2(seed, 0);
    const issue = v2StructureIssue(candidate.build);
    if (issue) throw Error('Invalid V2 fallback: ' + issue);
  }
  const { build, pattern } = candidate;
  const fragments = [...build.fragments].toSorted();
  const concepts = [...new Set(fragments.map((fragment) => V2_FRAGMENTS[fragment].concept))].toSorted();
  const families = [...new Set(fragments.map((fragment) => V2_FRAGMENTS[fragment].family))].toSorted();
  const difficulty = build.puzzle.solution.length > 3 ? 'Advanced design' : 'Intermediate design';
  build.puzzle.level.difficulty = difficulty;
  return {
    ...build.puzzle,
    metadata: {
      namespace: 'v2',
      generatorVersion: 2,
      seed,
      difficulty,
      objectivePattern: pattern.id,
      fragments,
      concepts,
      families,
      fingerprint: v2Fingerprint(pattern.id, build),
      graph: { nodes: build.nodes, edges: build.edges },
      fallback,
      attempts,
    },
  };
}
