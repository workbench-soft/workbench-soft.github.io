import type { TransportAction, transportModel } from '../../kinetic/transport-model.ts';
import type { runControlModel } from '../../kinetic/run-control-model.ts';
import type { RunSpeed } from '../../shared/machine-run-control-command.ts';
import { RunOptions } from './RunOptions.tsx';
import { workbenchControlsCopy } from './workbench-controls-copy.ts';

type Props = {
  model: ReturnType<typeof transportModel>;
  onAction: (action: TransportAction) => void;
  run: ReturnType<typeof runControlModel>;
  onStep: () => void;
  onSpeed: (speed: RunSpeed) => void;
  onTiming: () => void;
};

export function SimulationTransport({ model, onAction, run, onStep, onSpeed, onTiming }: Props) {
  const t = workbenchControlsCopy();
  const label = model.blockedReason ? `${model.label}. ${model.blockedReason}` : model.label;
  return (
    <>
      <output
        id="mode"
        class="transport-mode"
        title={model.blockedReason}
        aria-label={run.pending ? t.savingAction : label}
      >
        {run.pending ? t.saving : model.label}
      </output>
      <div class="transport-main" aria-busy={run.pending}>
        <button
          id="reset"
          aria-label={t.reset}
          title={t.reset}
          disabled={!model.reset && !run.pending}
          aria-disabled={!model.reset || undefined}
          onClick={() => onAction('reset')}
        >
          <span class="restart-icon" aria-hidden="true">
            ⟳
          </span>
        </button>
        <button
          id="play"
          class="primary"
          disabled={!model.play && !run.pending}
          aria-disabled={!model.play || undefined}
          title={model.blockedReason}
          aria-label={model.playLabel}
          onClick={() => onAction('play')}
        >
          ▶ <span class="run-caption">{model.playLabel}</span>
        </button>
        <button
          id="step"
          disabled={!run.step && !run.pending}
          aria-disabled={!run.step || undefined}
          title={run.stepReason || t.stepTitle}
          aria-label={t.stepAria}
          onClick={() => run.step && onStep()}
        >
          <span class="step-caption">{t.step}</span>
          <svg
            class="step-icon"
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m6 5 10 7-10 7V5Zm13 0v14" />
          </svg>
        </button>
        <RunOptions model={run} onSpeed={onSpeed} onTiming={onTiming} />
        <button
          id="pause"
          aria-label={t.pause}
          disabled={!model.pause && !run.pending}
          aria-disabled={!model.pause || undefined}
          onClick={() => onAction('pause')}
        >
          Ⅱ
        </button>
      </div>
    </>
  );
}
