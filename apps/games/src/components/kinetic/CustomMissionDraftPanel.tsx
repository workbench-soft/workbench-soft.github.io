import { useEffect, useRef } from 'preact/hooks';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import type { Blueprint } from '../../shared/machine.ts';
import { useCustomMissionDraft } from './use-custom-mission-draft.ts';
import { CustomMissionDraftFields } from './CustomMissionDraftFields.tsx';
import { CustomMissionStartingParts } from './CustomMissionStartingParts.tsx';
import { CustomMissionStock } from './CustomMissionStock.tsx';
import { CustomMissionBuildArea } from './CustomMissionBuildArea.tsx';
import { CustomMissionTimeLimit } from './CustomMissionTimeLimit.tsx';
import { CustomMissionObjectives } from './CustomMissionObjectives.tsx';
import { CustomMissionReveal } from './CustomMissionReveal.tsx';
import { lineageCopy } from '../../kinetic/custom-lineage-copy.ts';

type Props = { design: Blueprint; initial?: CustomDraftOptions; onClose: () => void };

export function CustomMissionDraftPanel({ design, initial, onClose }: Props) {
  const { options, message, busy, update, save, verify, cancel } = useCustomMissionDraft(design, initial);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section aria-label="Private mission draft">
      <h3 ref={heading} tabIndex={-1}>
        Private mission draft
      </h3>
      {options.sourceRevisionId && <p>Remix source revision: {options.sourceRevisionId}</p>}
      {options.previousRevisionId && (
        <p lang={lineageCopy().lang}>{lineageCopy().format('previous', { id: options.previousRevisionId })}</p>
      )}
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
        <CustomMissionObjectives
          design={design}
          target={options.targetId}
          goals={options.extraGoals ?? []}
          onChange={(extraGoals) => update({ ...options, extraGoals })}
        />
        <CustomMissionReveal reveal={options.reveal} onChange={(reveal) => update({ ...options, reveal })} />
        <CustomMissionTimeLimit maxTicks={options.maxTicks} onChange={(maxTicks) => update({ ...options, maxTicks })} />
        <CustomMissionStock design={design} options={options} onChange={(stock) => update({ ...options, stock })} />
        <CustomMissionBuildArea
          parts={design.parts}
          area={options.buildArea}
          onChange={(buildArea) => update({ ...options, buildArea })}
        />
      </fieldset>
      <div class="campaign-actions">
        <button type="button" disabled={busy} onClick={() => void verify()}>
          Validate reference locally
        </button>
        <button type="button" disabled={busy} onClick={save}>
          Export private draft
        </button>
        <button type="button" disabled={busy} onClick={() => void verify(true)}>
          Export player challenge file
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
      <p>Open the player file in Custom to test a construction without the reference or hint.</p>
      <output aria-live="polite">{message}</output>
    </section>
  );
}
