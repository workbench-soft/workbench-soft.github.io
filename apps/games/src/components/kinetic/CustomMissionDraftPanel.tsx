import { useEffect, useRef } from 'preact/hooks';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import type { Blueprint } from '../../shared/machine.ts';
import { useCustomMissionDraft } from './use-custom-mission-draft.ts';
import { CustomMissionDraftFields } from './CustomMissionDraftFields.tsx';
import { CustomMissionStartingParts } from './CustomMissionStartingParts.tsx';
import { CustomMissionStock } from './CustomMissionStock.tsx';
import { CustomMissionConnectionBudget } from './CustomMissionConnectionBudget.tsx';
import { CustomMissionBuildArea } from './CustomMissionBuildArea.tsx';
import { CustomMissionTimeLimit } from './CustomMissionTimeLimit.tsx';
import { CustomMissionObjectives } from './CustomMissionObjectives.tsx';
import { CustomMissionRequiredPart } from './CustomMissionRequiredPart.tsx';
import { CustomMissionReveal } from './CustomMissionReveal.tsx';
import { lineageCopy } from '../../kinetic/custom-lineage-copy.ts';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { design: Blueprint; initial?: CustomDraftOptions; onClose: () => void };

export function CustomMissionDraftPanel({ design, initial, onClose }: Props) {
  const { options, message, busy, update, save, verify, cancel } = useCustomMissionDraft(design, initial);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const t = customAuthoringCopy();
  return (
    <section class="custom-mission" aria-label={t.heading} lang={t.lang}>
      <h3 ref={heading} tabIndex={-1}>
        {t.heading}
      </h3>
      {options.sourceRevisionId && <p>{fill(t.source, { id: options.sourceRevisionId })}</p>}
      {options.previousRevisionId && (
        <p lang={lineageCopy().lang}>{lineageCopy().format('previous', { id: options.previousRevisionId })}</p>
      )}
      <p>{t.count(t.captured, design.parts.length)}</p>
      <fieldset disabled={busy}>
        <legend>{t.rules}</legend>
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
        <CustomMissionRequiredPart
          design={design}
          options={options}
          onChange={(requiredKind) => update({ ...options, requiredKind })}
        />
        <CustomMissionReveal reveal={options.reveal} onChange={(reveal) => update({ ...options, reveal })} />
        <CustomMissionTimeLimit maxTicks={options.maxTicks} onChange={(maxTicks) => update({ ...options, maxTicks })} />
        <CustomMissionStock design={design} options={options} onChange={(stock) => update({ ...options, stock })} />
        <CustomMissionConnectionBudget
          design={design}
          options={options}
          onChange={(connections) => update({ ...options, connections })}
        />
        <CustomMissionBuildArea
          parts={design.parts}
          area={options.buildArea}
          onChange={(buildArea) => update({ ...options, buildArea })}
        />
      </fieldset>
      <div class="campaign-actions">
        <button type="button" disabled={busy} onClick={() => void verify()}>
          {t.validate}
        </button>
        <button type="button" disabled={busy} onClick={save}>
          {t.exportDraft}
        </button>
        <button type="button" disabled={busy} onClick={() => void verify(true)}>
          {t.exportPlayer}
        </button>
        {busy && (
          <button type="button" onClick={cancel}>
            {t.cancel}
          </button>
        )}
        <button type="button" onClick={onClose}>
          {t.close}
        </button>
      </div>
      <p>{t.playerHelp}</p>
      <output aria-live="polite">{message}</output>
    </section>
  );
}
