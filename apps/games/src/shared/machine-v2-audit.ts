import { V2_CORPUS_LIMIT } from './machine-v2-corpus.ts';
import { v2LevelId, V2_GENERATOR_VERSION, V2_NAMESPACE } from './machine-v2-id.ts';
import { validateV2 } from './machine-v2-validation.ts';
import { checkV2TickBudget } from './machine-v2-simulation.ts';
import { REFERENCE_TICK_LIMIT } from './machine-reference-verification.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { v2FailureRecipe } from './machine-v2-diagnostic.ts';

export async function auditV2Seeds(input: readonly number[], maxTicks = REFERENCE_TICK_LIMIT) {
  if (!Array.isArray(input) || !input.length || input.length > V2_CORPUS_LIMIT) throw Error('Invalid V2 audit size');
  const seeds = [...input];
  if (new Set(seeds).size !== seeds.length) throw Error('Duplicate V2 audit seeds');
  const ids = seeds.map(v2LevelId);
  checkV2TickBudget(maxTicks);
  const failures: unknown[] = [];
  const patterns = new Set<string>();
  const fragments = new Set<string>();
  const fingerprints = new Set<string>();
  const familyCombinations = new Set<string>();
  let verified = 0;
  let caseCount = 0;
  let fallbackCount = 0;
  let maxReferenceTicks = 0;
  const started = performance.now();
  for (const id of ids) {
    try {
      const result = await validateV2(id, maxTicks);
      patterns.add(result.objectivePattern);
      result.fragments.forEach((fragment) => fragments.add(fragment));
      fingerprints.add(result.fingerprint);
      familyCombinations.add(result.families.join('+'));
      fallbackCount += Number(result.fallback);
      caseCount += result.cases.length;
      maxReferenceTicks = Math.max(maxReferenceTicks, result.reference.tick);
      if (result.verified) verified++;
      else failures.push(result);
    } catch (error) {
      failures.push(v2FailureRecipe(id, error));
    }
  }
  return {
    schemaVersion: 1 as const,
    namespace: V2_NAMESPACE,
    generatorVersion: V2_GENERATOR_VERSION,
    solverVersion: REPLAY_ENGINE,
    seeds,
    count: seeds.length,
    verified,
    caseCount,
    maxTicks,
    maxReferenceTicks,
    fallbackCount,
    distinctFingerprints: fingerprints.size,
    familyCombinations: [...familyCombinations].toSorted(),
    patterns: [...patterns].toSorted(),
    fragments: [...fragments].toSorted(),
    durationMs: Math.round(performance.now() - started),
    failures,
  };
}
