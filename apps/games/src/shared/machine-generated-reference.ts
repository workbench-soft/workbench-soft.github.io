import { campaignLevel, FIRST_CAMPAIGN, MAX_LEVEL } from './machine-campaign.ts';
import { remixLevel, REMIX_START } from './machine-remix.ts';
import { isPowerLevel, powerRemix } from './machine-power-remix.ts';
import { REFERENCE_TICK_LIMIT, verifyReference } from './machine-reference-verification.ts';
import { generateV2 } from './machine-v2-generator.ts';
import { isV2Level, v2Seed, V2_GENERATOR_VERSION, V2_NAMESPACE } from './machine-v2-id.ts';

export const LEGACY_GENERATOR_VERSION = 1;

export function generatedReference(id: number) {
  if (!Number.isSafeInteger(id)) return;
  if (isV2Level(id)) return { namespace: V2_NAMESPACE, puzzle: generateV2(id) };
  if (isPowerLevel(id)) return { namespace: 'power' as const, puzzle: powerRemix(id) };
  if (id < FIRST_CAMPAIGN || id > MAX_LEVEL) return;
  if (id >= REMIX_START) return { namespace: 'remix' as const, puzzle: remixLevel(id) };
  return { namespace: 'gravity' as const, puzzle: campaignLevel(id) };
}

// Verify the exact published mapping; legacy seed identities stay unchanged.
export async function verifyGeneratedReference(id: number, maxTicks = REFERENCE_TICK_LIMIT) {
  const reference = generatedReference(id);
  if (!reference) throw Error('Unknown generated mission');
  return {
    generatorVersion: reference.namespace === V2_NAMESPACE ? V2_GENERATOR_VERSION : LEGACY_GENERATOR_VERSION,
    namespace: reference.namespace,
    seed: reference.namespace === V2_NAMESPACE ? v2Seed(id) : id,
    ...(reference.namespace === V2_NAMESPACE ? { metadata: reference.puzzle.metadata } : {}),
    ...(await verifyReference(id, reference.puzzle, maxTicks)),
  };
}
