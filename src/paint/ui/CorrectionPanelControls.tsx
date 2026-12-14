import { styles, scenes } from './color-correction-style-copy';
import type { CorrectionCopy } from './color-correction-copy';
import type { useColorCorrectionPanel } from './use-color-correction-panel';
import { CorrectionBasicControls } from './CorrectionBasicControls';
import { CorrectionAdvancedControls } from './CorrectionAdvancedControls';
import { CorrectionChanges } from './CorrectionChanges';

type Props = { model: ReturnType<typeof useColorCorrectionPanel>; copy: CorrectionCopy };

export function CorrectionAutoControls({ model, copy }: Props) {
  return (
    <div style={{ display: 'grid', gap: 8, marginBlockEnd: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,255px),1fr))', gap: 8 }}>
        <select
          aria-label={copy.photoStyle}
          value={model.mode}
          disabled={model.autoBusy}
          style={{ minHeight: 44, minWidth: 0, width: '100%' }}
          onChange={(event) => model.selectMode(Number(event.target.value))}
        >
          {styles.map((key, index) => (
            <option key={key} value={index - 1}>
              {copy[key]}
            </option>
          ))}
        </select>
        <button type="button" onClick={model.runAuto} style={{ fontWeight: 600, minHeight: 44 }}>
          {model.autoBusy ? copy.cancelAuto : copy.auto}
        </button>
      </div>
      {model.autoBusy && <p role="status">{copy.autoWorking}</p>}
      {model.autoCancelled && <p role="status">{copy.autoCancelled}</p>}
      {model.autoError && <p role="alert">{copy.autoError}</p>}
      {model.auto && (
        <div role="status">
          <p className="guide">
            {model.settings.advanced.photo && copy[scenes[model.settings.advanced.photo.scene]] + ' · '}
            {model.auto.reasons.map((reason) => copy[reason === 'exposure' ? 'evReason' : reason]).join(' · ')}
          </p>
          <CorrectionChanges
            title={copy.autoChanges}
            changes={model.auto.changes}
            copy={copy}
            expanded={model.auto.changes.length > 0 && model.auto.changes.length <= 2}
          />
        </div>
      )}
    </div>
  );
}

export function CorrectionPanelControls({ model, copy }: Props) {
  return (
    <div style={{ display: 'grid', gap: 10, minWidth: 0, alignContent: 'start' }}>
      <CorrectionChanges title={copy.allChanges} changes={model.changes} copy={copy} />
      <CorrectionBasicControls
        settings={model.settings}
        edit={model.edit}
        copy={copy}
        locked={model.locked}
        setLock={model.setLock}
      />
      <CorrectionAdvancedControls settings={model.settings} edit={model.edit} copy={copy} />
    </div>
  );
}
