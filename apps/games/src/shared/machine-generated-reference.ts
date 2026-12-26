import { campaignLevel, FIRST_CAMPAIGN, MAX_LEVEL } from './machine-campaign.ts';
import { remixLevel, REMIX_START } from './machine-remix.ts';
import { isPowerLevel, powerRemix } from './machine-power-remix.ts';
import { REFERENCE_TICK_LIMIT, verifyReference } from './machine-reference-verification.ts';
import { generateV2 } from './machine-v2-generator.ts';
import { levelSeed } from './machine-seeded-id.ts';
import { isV2Level, V2_GENERATOR_VERSION, V2_NAMESPACE } from './machine-v2-id.ts';
import { v3Reference } from './machine-v3-reference.ts';
import { isV3Level, V3_GENERATOR_VERSION, V3_NAMESPACE } from './machine-v3-id.ts';

export const LEGACY_GENERATOR_VERSION = 1;
const VERSIONS: Partial<Record<string, number>> = {
  [V2_NAMESPACE]: V2_GENERATOR_VERSION,
  [V3_NAMESPACE]: V3_GENERATOR_VERSION,
};

export function generatedReference(id: number) {
  if (!Number.isSafeInteger(id)) return;
  if (isV2Level(id)) return { namespace: V2_NAMESPACE, puzzle: generateV2(id) };
  if (isV3Level(id)) return { namespace: V3_NAMESPACE, puzzle: v3Reference(id) };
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
    generatorVersion: VERSIONS[reference.namespace] ?? LEGACY_GENERATOR_VERSION,
    namespace: reference.namespace,
    seed: levelSeed(id) ?? id,
    ...('metadata' in reference.puzzle ? { metadata: reference.puzzle.metadata } : {}),
    ...(await verifyReference(id, reference.puzzle, maxTicks)),
  };
}
