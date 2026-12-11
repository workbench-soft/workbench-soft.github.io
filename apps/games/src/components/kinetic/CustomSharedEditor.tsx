import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { PrivateMissionEditor } from '../../shared/machine-custom-draft-import.ts';
import { remixCustomMission } from '../../shared/machine-custom-remix.ts';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { objectiveErrorText } from '../../kinetic/custom-objective-copy.ts';

type Props = { challenge: PlayerChallenge; revisionId: string; intro?: ComponentChildren; onClose: () => void };
// Editor links and community listings both fork through the digest-checked revision ID.
export function CustomSharedEditor({ challenge, revisionId, intro, onClose }: Props) {
  const [draft, setDraft] = useState<PrivateMissionEditor>();
  const [initial, setInitial] = useState<Part[]>();
  const [message, setMessage] = useState('');
  function fork(placed: readonly Part[]) {
    try {
      const editor = remixCustomMission(challenge, revisionId, placed);
      setInitial(editor.design.parts.slice(challenge.level.parts.length));
      setDraft(editor);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? objectiveErrorText(error.message) : 'Unable to create private remix.');
    }
  }
  return (
    <section aria-label="Shared mission editor">
      {intro === undefined ? (
        <p>
          Editor access · Create your own private draft from your construction. The original mission cannot be changed.
        </p>
      ) : (
        intro
      )}
      {draft ? (
        <CustomMissionDraftPanel design={draft.design} initial={draft.options} onClose={() => setDraft(undefined)} />
      ) : (
        <CustomPlayerPanel challenge={challenge} initial={initial} onRemix={fork} onClose={onClose} />
      )}
      <output aria-live="polite">{message}</output>
    </section>
  );
}
