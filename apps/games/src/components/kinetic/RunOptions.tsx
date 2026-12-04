import type { RunSpeed } from '../../shared/machine-run-control-command.ts';
import type { runControlModel } from '../../kinetic/run-control-model.ts';

export function RunOptions({
  model,
  onSpeed,
  onTiming,
}: {
  model: ReturnType<typeof runControlModel>;
  onSpeed: (speed: RunSpeed) => void;
  onTiming: () => void;
}) {
  return (
    <details class="run-options" id="run-options" onToggle={onTiming}>
      <summary aria-label="Simulation speed and timing">{model.value}×</summary>
      <div class="run-options-panel">
        <label htmlFor="run-speed">Simulation speed</label>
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
          <option value="0.25">0.25× · Quarter speed</option>
          <option value="0.5">0.5× · Half speed</option>
          <option value="1">1× · Normal speed</option>
          <option value="2">2× · Double speed</option>
        </select>
        <p id="run-speed-help">{model.speedReason || 'Physics stays at 60 fixed steps per second of simulation.'}</p>
        <output id="run-clock" aria-label="Simulation timing" aria-live="off"></output>
        <p>
          Step advances 1/60 second while paused. Runs end at 120 active or simulated seconds. Reset returns to editing
          at 1× speed.
        </p>
      </div>
    </details>
  );
}
