import { createCustomDraft, type PrivateMissionDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { verifyCustomDraft } from './machine-custom-draft-verify.ts';
import { customBuildArea, type CustomBuildArea } from './machine-custom-build-area.ts';
import { customTickLimit } from './machine-custom-time.ts';
import { copyPart } from './machine-part-settings.ts';
import { playerGoal } from './machine-custom-goals.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import type { Inventory, Level } from './machine-level-types.ts';
import { playerReveal, type PlayerReveal } from './machine-custom-reveal.ts';
import { customLineageField, type LineageField } from './machine-custom-lineage.ts';
import { levelConnections, type ConnectionKind } from './machine-custom-connections.ts';

export type PlayerChallenge = PlayerReveal &
  LineageField & {
    schemaVersion: 1;
    sourceRevisionId?: string;
    kind: 'kinetic-player-challenge';
    engine: typeof REPLAY_ENGINE;
    maxTicks: number;
    buildArea?: CustomBuildArea;
    level: Pick<Level, 'title' | 'description' | 'parts' | 'goals' | 'budget' | ConnectionKind> & {
      inventory: Inventory;
    };
  };

// Call only with a canonical draft. The hint and solution reach players only when the author chose so.
export function playerChallengeFromDraft(draft: PrivateMissionDraft): PlayerChallenge {
  const { title, description, parts, goals, budget, inventory } = draft.level;
  const buildArea = customBuildArea(draft.buildArea);
  const challenge: PlayerChallenge = {
    schemaVersion: 1,
    ...(draft.sourceRevisionId ? { sourceRevisionId: draft.sourceRevisionId } : {}),
    kind: 'kinetic-player-challenge',
    engine: REPLAY_ENGINE,
    maxTicks: customTickLimit(draft.maxTicks),
    ...(buildArea ? { buildArea } : {}),
    level: {
      title,
      description,
      parts: parts.map(copyPart),
      goals: goals.map(playerGoal),
      budget,
      inventory: { ...inventory },
      ...levelConnections(draft.level),
    },
    ...playerReveal(draft.reveal, draft.level.hint ?? '', draft.solution, draft.solutionWires),
    ...customLineageField(draft.previousRevisionId),
  };
  return challenge;
}

// Local-only packaging, never a server receipt or proof supplied by the client.
export async function preparePlayerChallenge(input: unknown, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const { design, options } = reopenPrivateMission(input);
  const draft = createCustomDraft(design, options);
  const result = await verifyCustomDraft(draft, signal);
  signal?.throwIfAborted();
  if (result.kind !== 'solved') return result;
  return { ...result, challenge: playerChallengeFromDraft(draft) };
}
