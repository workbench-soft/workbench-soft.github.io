import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { PrivateMissionEditor } from '../../shared/machine-custom-draft-import.ts';
import { remixCustomMission } from '../../shared/machine-custom-remix.ts';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customShareCopy } from '../../kinetic/custom-share-copy.ts';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';

type Props = { challenge: PlayerChallenge; revisionId: string; intro?: ComponentChildren; onClose: () => void };
// Editor links and community listings both fork through the digest-checked revision ID.
export function CustomSharedEditor({ challenge, revisionId, intro, onClose }: Props) {
  const [draft, setDraft] = useState<PrivateMissionEditor>();
  const [initial, setInitial] = useState<Part[]>();
  const [initialWires, setInitialWires] = useState<ReferenceWire[]>();
  const [message, setMessage] = useState('');
  const t = customShareCopy();
  function fork(placed: readonly Part[], wires: readonly ReferenceWire[]) {
    try {
      const editor = remixCustomMission(challenge, revisionId, placed, wires);
      setInitial(editor.design.parts.slice(challenge.level.parts.length));
      setInitialWires([...wires]);
      setDraft(editor);
      setMessage('');
    } catch (error) {
      setMessage(customErrorText(error));
    }
  }
  return (
    <section aria-label={t.editorRegion}>
      {intro === undefined ? <p lang={t.lang}>{t.editorIntro}</p> : intro}
      {draft ? (
        <CustomMissionDraftPanel design={draft.design} initial={draft.options} onClose={() => setDraft(undefined)} />
      ) : (
        <CustomPlayerPanel {...{ challenge, initial, initialWires }} onRemix={fork} onClose={onClose} />
      )}
      <output aria-live="polite">{message}</output>
    </section>
  );
}
