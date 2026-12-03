import { campaignLevel, FIRST_CAMPAIGN, MAX_LEVEL } from './machine-campaign.ts';
import { remixLevel, REMIX_START } from './machine-remix.ts';
import { isPowerLevel, powerRemix } from './machine-power-remix.ts';
import { REFERENCE_TICK_LIMIT, verifyReference } from './machine-reference-verification.ts';

export const LEGACY_GENERATOR_VERSION = 1;

export function generatedReference(id: number) {
  if (!Number.isSafeInteger(id)) return;
  if (isPowerLevel(id)) return { namespace: 'power' as const, puzzle: powerRemix(id) };
  if (id < FIRST_CAMPAIGN || id > MAX_LEVEL) return;
  if (id >= REMIX_START) return { namespace: 'remix' as const, puzzle: remixLevel(id) };
  return { namespace: 'gravity' as const, puzzle: campaignLevel(id) };
}

// Read-only verification of the published legacy V1 seed mapping.
// The result is not a publication gate for the existing infinite catalogue.
export async function verifyGeneratedReference(id: number, maxTicks = REFERENCE_TICK_LIMIT) {
  const reference = generatedReference(id);
  if (!reference) throw Error('Unknown generated mission');
  return {
    generatorVersion: LEGACY_GENERATOR_VERSION,
    namespace: reference.namespace,
    seed: id,
    ...(await verifyReference(id, reference.puzzle, maxTicks)),
  };
}
