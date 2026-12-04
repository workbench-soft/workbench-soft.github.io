import type { ArrangeOperation } from '../../shared/machine-arrange-command.ts';
import type { ArrangementModel } from '../../kinetic/arrange-model.ts';
import { ALIGN_OPTIONS } from '../../kinetic/arrange-options.ts';
import { ArrangeRotation } from './ArrangeRotation.tsx';

export function ArrangePanel({
  model,
  context,
  onAction,
}: {
  model: ArrangementModel;
  context: string;
  onAction: (operation: ArrangeOperation) => string;
}) {
  return (
    <details class="arrange-panel precise-panel" id="arrange-options">
      <summary>Arrange selection</summary>
      <p id="arrange-note">
        {model.reason || `${model.count} selected. Connections keep their original settings and rest lengths.`}
      </p>
      <fieldset aria-busy={model.pending} aria-describedby="arrange-align-note">
        <legend>Align parts</legend>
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
        <p id="arrange-align-note">Align two or more parts to the selection’s edges or centre.</p>
      </fieldset>
      <fieldset aria-busy={model.pending} aria-describedby="arrange-distribute-note">
        <legend>Evenly spaced centres</legend>
        <div class="arrange-pair">
          <button
            id="distribute-horizontal"
            disabled={!model.distribute && !model.pending}
            aria-disabled={!model.distribute || undefined}
            onClick={() => model.distribute && onAction({ t: 'distribute', axis: 'x' })}
          >
            Horizontal centres
          </button>
          <button
            id="distribute-vertical"
            disabled={!model.distribute && !model.pending}
            aria-disabled={!model.distribute || undefined}
            onClick={() => model.distribute && onAction({ t: 'distribute', axis: 'y' })}
          >
            Vertical centres
          </button>
        </div>
        <p id="arrange-distribute-note">Select at least three parts. First and last centres stay fixed.</p>
      </fieldset>
      <ArrangeRotation enabled={model.rotate} pending={model.pending} context={context} onAction={onAction} />
      <p>
        A rotation moves the whole selection together. If any part leaves the workspace, the complete action is refused.
      </p>
    </details>
  );
}
