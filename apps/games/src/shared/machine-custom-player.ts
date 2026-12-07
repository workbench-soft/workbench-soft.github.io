import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { CUSTOM_DRAFT_TICK_LIMIT, verifyCustomDraft } from './machine-custom-draft-verify.ts';
import { copyPart } from './machine-part-settings.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import type { Inventory, Level } from './machine-level-types.ts';

export type PlayerChallenge = {
  schemaVersion: 1;
  kind: 'kinetic-player-challenge';
  engine: typeof REPLAY_ENGINE;
  maxTicks: typeof CUSTOM_DRAFT_TICK_LIMIT;
  level: Pick<Level, 'title' | 'description' | 'parts' | 'goals' | 'budget'> & { inventory: Inventory };
};

// Local-only packaging, never a server receipt or proof supplied by the client.
// Rebuild the draft at the boundary; never copy its reference or optional hint.
export async function preparePlayerChallenge(input: unknown, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const { design, options } = reopenPrivateMission(input);
  const draft = createCustomDraft(design, options);
  const result = await verifyCustomDraft(draft, signal);
  signal?.throwIfAborted();
  if (result.kind !== 'solved') return result;
  const { title, description, parts, goals, budget, inventory } = draft.level;
  const challenge: PlayerChallenge = {
    schemaVersion: 1,
    kind: 'kinetic-player-challenge',
    engine: REPLAY_ENGINE,
    maxTicks: CUSTOM_DRAFT_TICK_LIMIT,
    level: {
      title,
      description,
      parts: parts.map(copyPart),
      goals: goals.map(({ id, kind, x, y, maxSpeed }) => ({ id, kind, x, y, maxSpeed })),
      budget,
      inventory: { ...inventory },
    },
  };
  return { ...result, challenge };
}
