import { Select } from '@workbench-soft/web-ui/select';
import type { LiquifyMode } from '../engine/liquify-dab';
import type { CorrectionCopy } from './color-correction-copy';
import type { LiquifyCopy } from './liquify-copy';
import type { mountLiquifySession } from './liquify-session-mount';
import { CorrectionField } from './CorrectionField';

type Mounted = ReturnType<typeof mountLiquifySession>;
export type LiquifyState = Mounted['commands']['state'];
type Props = { mounted: Mounted; state: LiquifyState; busy: boolean; copy: CorrectionCopy; labels: LiquifyCopy };

const modes = ['push', 'pucker', 'bloat', 'reconstruct'] as const satisfies readonly LiquifyMode[];
const percent = (value: number) => Math.round(value * 100);

export function LiquifyControls({ mounted, state, busy, copy, labels }: Props) {
  const { brush } = state;
  const { setBrush, setBefore } = mounted.commands;
  const locked = busy || !state.canEdit;
  return (
    <div className="liquify-controls">
      <fieldset disabled={locked}>
        <Select
          id="liquifyMode"
          label={labels.mode}
          options={modes.map((value) => ({ value, label: labels[value] }))}
          value={brush.mode}
          placeholder={labels.mode}
          unavailableLabel={labels.mode}
          disabled={locked}
          onValueChange={(mode) => setBrush({ ...brush, mode: mode as LiquifyMode })}
        />
        <CorrectionField
          label={labels.size}
          value={Math.round(brush.size)}
          min={1}
          max={1024}
          step={1}
          copy={copy}
          onChange={(size) => setBrush({ ...brush, size })}
        />
        <CorrectionField
          label={labels.strength}
          value={percent(brush.strength)}
          min={0}
          max={100}
          step={1}
          copy={copy}
          onChange={(value) => setBrush({ ...brush, strength: value / 100 })}
        />
        <CorrectionField
          label={labels.feather}
          value={percent(brush.feather)}
          min={0}
          max={100}
          step={1}
          copy={copy}
          onChange={(value) => setBrush({ ...brush, feather: value / 100 })}
        />
        <button type="button" aria-pressed={state.before} onClick={() => setBefore(!state.before)}>
          {labels.before}
        </button>
      </fieldset>
      <div className="liquify-zoom">
        <button type="button" onClick={() => mounted.zoom(0.8)}>
          {labels.zoomOut}
        </button>
        <button type="button" onClick={() => mounted.zoom(1.25)}>
          {labels.zoomIn}
        </button>
        <button type="button" onClick={mounted.fit}>
          {labels.fit}
        </button>
      </div>
    </div>
  );
}
