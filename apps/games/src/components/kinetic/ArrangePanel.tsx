import type { ArrangeOperation } from '../../shared/machine-arrange-command.ts';
import type { ArrangementModel } from '../../kinetic/arrange-model.ts';
import { ALIGN_OPTIONS } from '../../kinetic/arrange-options.ts';
import { ArrangeRotation } from './ArrangeRotation.tsx';
import { arrangePanelCopy } from './arrange-panel-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export function ArrangePanel({
  model,
  context,
  onAction,
}: {
  model: ArrangementModel;
  context: string;
  onAction: (operation: ArrangeOperation) => string;
}) {
  const t = arrangePanelCopy();
  return (
    <details class="arrange-panel" id="arrange-options">
      <summary>{t.summary}</summary>
      <p id="arrange-note">{model.reason || fill(t.selected, { n: model.count })}</p>
      <fieldset aria-busy={model.pending} aria-describedby="arrange-align-note">
        <legend>{t.align}</legend>
        <div class="arrange-grid">
          {ALIGN_OPTIONS.map(({ id, label, operation }) => (
            <button
              key={id}
              id={id}
              disabled={!model.align && !model.pending}
              aria-disabled={!model.align || undefined}
              onClick={() => model.align && onAction(operation)}
            >
              {label}
            </button>
          ))}
        </div>
        <p id="arrange-align-note">{t.alignNote}</p>
      </fieldset>
      <fieldset aria-busy={model.pending} aria-describedby="arrange-distribute-note">
        <legend>{t.spaced}</legend>
        <div class="arrange-pair">
          <button
            id="distribute-horizontal"
            disabled={!model.distribute && !model.pending}
            aria-disabled={!model.distribute || undefined}
            onClick={() => model.distribute && onAction({ t: 'distribute', axis: 'x' })}
          >
            {t.horizontal}
          </button>
          <button
            id="distribute-vertical"
            disabled={!model.distribute && !model.pending}
            aria-disabled={!model.distribute || undefined}
            onClick={() => model.distribute && onAction({ t: 'distribute', axis: 'y' })}
          >
            {t.vertical}
          </button>
        </div>
        <p id="arrange-distribute-note">{t.spacedNote}</p>
      </fieldset>
      <ArrangeRotation enabled={model.rotate} pending={model.pending} context={context} onAction={onAction} />
      <p>{t.rotationNote}</p>
    </details>
  );
}
