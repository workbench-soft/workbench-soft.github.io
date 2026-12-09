import { useEffect, useRef, useState } from 'preact/hooks';
import type { Blueprint } from '../../shared/machine.ts';
import { createCustomDraft, type CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { downloadPrivateMission, downloadPlayerMission } from '../../kinetic/custom-mission-draft-file.ts';
import { runCustomMissionWorker } from '../../kinetic/custom-mission-worker-client.ts';
import { customTickLimit } from '../../shared/machine-custom-time.ts';
import { objectiveErrorText } from '../../kinetic/custom-objective-copy.ts';
export function useCustomMissionDraft(design: Blueprint, initial?: CustomDraftOptions) {
  const [options, setOptions] = useState<CustomDraftOptions>(
    initial ?? {
      title: 'My delivery mission',
      description: '',
      hint: '',
      targetId: '',
      lockedIds: [],
      x: 480,
      y: 320,
    },
  );
  const [message, setMessage] = useState(initial ? 'Private draft reopened. Validate again after editing.' : '');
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
      setMessage('Private draft exported. It contains your reference solution; do not share it with players.');
    } catch (error) {
      setMessage(error instanceof Error ? objectiveErrorText(error.message) : 'Unable to export draft.');
    }
  }
  async function verify(exportPlayer = false) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage('Checking starting scene and reference solution…');
    try {
      const draft = createCustomDraft(design, options);
      const result = await runCustomMissionWorker({ kind: 'draft', draft }, controller.signal);
      if (controller.signal.aborted) return;
      if (result.kind === 'solved' && exportPlayer) {
        const { playerChallengeFromDraft } = await import('../../shared/machine-custom-player.ts');
        if (controller.signal.aborted) return;
        downloadPlayerMission(playerChallengeFromDraft(draft));
        setMessage('Player challenge exported without the reference or hint. Not published.');
        return;
      }
      setMessage(
        result.kind === 'solved'
          ? 'Local reference solved in ' + result.ticks + ' ticks. Not published.'
          : result.kind === 'trivial'
            ? 'The starting scene already wins. Change the destination or locked parts.'
            : 'Reference did not solve within ' +
              customTickLimit(draft.maxTicks) +
              ' ticks. Edit the mission and try again.',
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
    setMessage('Local validation cancelled.');
  }
  return { options, message, busy, update, save, verify, cancel };
}
