import { generateV2 } from './machine-v2-generator.ts';
import { v2ReferenceDesign } from './machine-v2-design.ts';
import { v2Seed, V2_GENERATOR_VERSION, V2_NAMESPACE } from './machine-v2-id.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';

export function v2FailureRecipe(id: number, error: unknown) {
  const identity = {
    missionId: id,
    seed: v2Seed(id),
    namespace: V2_NAMESPACE,
    generatorVersion: V2_GENERATOR_VERSION,
    solverVersion: REPLAY_ENGINE,
    error: error instanceof Error ? error.message : String(error),
    // An exception before a returned simulation report has no observed tick/trace.
    tick: null,
    trace: null,
    stage: 'generation-or-reference-exception',
  };
  try {
    const puzzle = generateV2(id);
    const recipe = { level: puzzle.level, solution: puzzle.solution, solutionWires: puzzle.solutionWires };
    try {
      return { ...identity, metadata: puzzle.metadata, recipe, blueprint: v2ReferenceDesign(id, puzzle) };
    } catch (constructionError) {
      return { ...identity, metadata: puzzle.metadata, recipe, constructionError: String(constructionError) };
    }
  } catch (generationError) {
    return { ...identity, generationError: String(generationError) };
  }
}
