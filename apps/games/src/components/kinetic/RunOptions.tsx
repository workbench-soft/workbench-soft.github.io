import type { RunSpeed } from '../../shared/machine-run-control-command.ts';
import type { runControlModel } from '../../kinetic/run-control-model.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { sessionPanelCopy } from './session-panel-copy.ts';

export function RunOptions({
  model,
  onSpeed,
  onTiming,
}: {
  model: ReturnType<typeof runControlModel>;
  onSpeed: (speed: RunSpeed) => void;
  onTiming: () => void;
}) {
  const t = sessionPanelCopy();
  return (
    <details class="run-options" id="run-options" onToggle={onTiming} lang={t.lang}>
      <summary aria-label={fill(t.speedSummary, { speed: model.value })}>{model.value}×</summary>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Focus enables native keyboard scrolling of bounded timing details. */}
      <section id="run-options-panel" class="run-options-panel" tabIndex={0} aria-label={t.timing}>
        <label htmlFor="run-speed">{t.speed}</label>
        <select
          id="run-speed"
          value={model.value}
          disabled={!model.speed && !model.pending}
          aria-disabled={!model.speed || undefined}
          title={model.speedReason}
          aria-describedby="run-speed-help"
          onChange={(event) => {
            if (model.speed) onSpeed(Number(event.currentTarget.value) as RunSpeed);
            else event.currentTarget.value = String(model.value);
          }}
        >
          <option value="0.25">0.25× · {t.quarter}</option>
          <option value="0.5">0.5× · {t.half}</option>
          <option value="1">1× · {t.normal}</option>
          <option value="2">2× · {t.double}</option>
        </select>
        <p id="run-speed-help">{model.speedReason || t.physics}</p>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard focus reveals the complete clock inside the short scrolling panel. */}
        <output id="run-clock" tabIndex={0} aria-label={t.timing} aria-live="off"></output>
        <p>{t.stepHelp}</p>
      </section>
    </details>
  );
}
