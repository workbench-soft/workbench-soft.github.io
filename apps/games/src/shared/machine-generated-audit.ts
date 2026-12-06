import { REFERENCE_TICK_LIMIT } from './machine-reference-verification.ts';
import { generatedReference, verifyGeneratedReference } from './machine-generated-reference.ts';

export const GENERATED_AUDIT_LIMIT = 100;

export async function auditGeneratedReferences(ids: readonly number[], maxTicks = REFERENCE_TICK_LIMIT) {
  if (!Array.isArray(ids) || !ids.length || ids.length > GENERATED_AUDIT_LIMIT)
    throw Error('Invalid generated audit size');
  const seeds = [...ids];
  if (new Set(seeds).size !== seeds.length || seeds.some((id) => !generatedReference(id)))
    throw Error('Invalid generated audit seeds');
  if (!Number.isInteger(maxTicks) || maxTicks < 1 || maxTicks > REFERENCE_TICK_LIMIT)
    throw Error('Invalid generated audit tick budget');
  const results = [];
  for (const seed of seeds) {
    try {
      const result = await verifyGeneratedReference(seed, maxTicks);
      results.push({ seed, status: result.won ? ('verified' as const) : ('unsolved' as const), result });
    } catch (error) {
      results.push({ seed, status: 'invalid' as const, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return {
    schemaVersion: 1 as const,
    maxTicks,
    verified: results.filter((row) => row.status === 'verified').length,
    results,
  };
}
