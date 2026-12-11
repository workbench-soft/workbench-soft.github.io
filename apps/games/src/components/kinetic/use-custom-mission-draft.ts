import { useEffect, useRef, useState } from 'preact/hooks';
import type { Blueprint } from '../../shared/machine.ts';
import { createCustomDraft, type CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { downloadPrivateMission, downloadPlayerMission } from '../../kinetic/custom-mission-draft-file.ts';
import { runCustomMissionWorker } from '../../kinetic/custom-mission-worker-client.ts';
import { customTickLimit } from '../../shared/machine-custom-time.ts';
import { objectiveErrorText } from '../../kinetic/custom-objective-copy.ts';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';
export function useCustomMissionDraft(design: Blueprint, initial?: CustomDraftOptions) {
  const t = customAuthoringCopy();
  const [options, setOptions] = useState<CustomDraftOptions>(
    initial ?? {
      title: t.defaultTitle,
      description: '',
      hint: '',
      targetId: '',
      lockedIds: [],
      x: 480,
      y: 320,
    },
  );
  const [message, setMessage] = useState(initial ? t.reopened : '');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  function update(next: CustomDraftOptions) {
    setOptions(next);
    setMessage('');
  }
  function save() {
    try {
      downloadPrivateMission(createCustomDraft(design, options));
      setMessage(t.exported);
    } catch (error) {
      setMessage(error instanceof Error ? objectiveErrorText(error.message) : 'Unable to export draft.');
    }
  }
  async function verify(exportPlayer = false) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage(t.checking);
    try {
      const draft = createCustomDraft(design, options);
      const result = await runCustomMissionWorker({ kind: 'draft', draft }, controller.signal);
      if (controller.signal.aborted) return;
      if (result.kind === 'solved' && exportPlayer) {
        const { playerChallengeFromDraft } = await import('../../shared/machine-custom-player.ts');
        if (controller.signal.aborted) return;
        downloadPlayerMission(playerChallengeFromDraft(draft));
        setMessage(t.playerExported);
        return;
      }
      setMessage(
        result.kind === 'solved'
          ? t.count(t.solved, result.ticks)
          : result.kind === 'trivial'
            ? t.trivial
            : t.count(t.unsolved, customTickLimit(draft.maxTicks)),
      );
    } catch (error) {
      if (!controller.signal.aborted)
        setMessage(error instanceof Error ? objectiveErrorText(error.message) : 'Validation failed.');
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }
  function cancel() {
    pending.current?.abort();
    pending.current = undefined;
    setBusy(false);
    setMessage(t.cancelled);
  }
  return { options, message, busy, update, save, verify, cancel };
}
