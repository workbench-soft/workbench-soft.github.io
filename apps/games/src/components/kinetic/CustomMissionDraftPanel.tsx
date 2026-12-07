import type { Blueprint } from '../../shared/machine.ts';
import { useCustomMissionDraft } from './use-custom-mission-draft.ts';
import { CustomMissionDraftFields } from './CustomMissionDraftFields.tsx';
import { CustomMissionStartingParts } from './CustomMissionStartingParts.tsx';

export function CustomMissionDraftPanel({ design, onClose }: { design: Blueprint; onClose: () => void }) {
  const { options, message, busy, update, save, verify, cancel } = useCustomMissionDraft(design);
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
        <button type="button" disabled={busy} onClick={save}>
          Export private draft
        </button>
        {busy && (
          <button type="button" onClick={cancel}>
            Cancel validation
          </button>
        )}
        <button type="button" onClick={onClose}>
          Close draft
        </button>
      </div>
      <output aria-live="polite">{message}</output>
    </section>
  );
}
