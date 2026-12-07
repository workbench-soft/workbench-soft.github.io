import { useEffect, useRef, useState } from 'preact/hooks';
import type { Blueprint } from '../../shared/machine.ts';
import { createCustomDraft, type CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { downloadPrivateMission } from '../../kinetic/custom-mission-draft-file.ts';
import { CustomMissionDraftFields } from './CustomMissionDraftFields.tsx';
import { CustomMissionStartingParts } from './CustomMissionStartingParts.tsx';

export function CustomMissionDraftPanel({ design, onClose }: { design: Blueprint; onClose: () => void }) {
  const [options, setOptions] = useState<CustomDraftOptions>({
    title: 'My delivery mission',
    description: '',
    hint: '',
    targetId: '',
    lockedIds: [],
    x: 480,
    y: 320,
  });
  const [message, setMessage] = useState('');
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
      setMessage(error instanceof Error ? error.message : 'Unable to export draft.');
    }
  }
  async function verify() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage('Checking starting scene and reference solution…');
    try {
      const draft = createCustomDraft(design, options);
      const { verifyCustomDraft } = await import('../../shared/machine-custom-draft-verify.ts');
      const result = await verifyCustomDraft(draft, controller.signal);
      if (!controller.signal.aborted)
        setMessage(
          result.kind === 'solved' ? 'Local reference solved in ' + result.ticks + ' ticks. Not published.'
            : result.kind === 'trivial' ? 'The starting scene already wins. Change the destination or locked parts.'
              : 'Reference did not solve within 900 ticks. Edit the workshop or destination and try again.',
        );
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Validation failed.');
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
  return (
    <section aria-label="Private mission draft">
      <h3>Private mission draft</h3>
      <p>Captured workshop: {design.parts.length} parts. Export is private and does not publish a level.</p>
      <fieldset disabled={busy}>
        <legend>Delivery mission rules</legend>
        <CustomMissionDraftFields options={options} onChange={update} />
        <CustomMissionStartingParts
          design={design}
          target={options.targetId}
          locked={options.lockedIds}
          disabled={busy}
          onTarget={(targetId) => update({ ...options, targetId })}
          onLocked={(lockedIds) => update({ ...options, lockedIds })}
        />
      </fieldset>
      <div class="campaign-actions">
        <button type="button" disabled={busy} onClick={() => void verify()}>
          Validate reference locally
        </button>
        <button type="button" disabled={busy} onClick={save}>Export private draft</button>
        {busy && <button type="button" onClick={cancel}>Cancel validation</button>}
        <button type="button" onClick={onClose}>Close draft</button>
      </div>
      <output aria-live="polite">{message}</output>
    </section>
  );
}
