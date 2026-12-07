import { correctionKeys, correctionRange } from '../engine/color-correction-schema';
import type { CorrectionKey } from '../engine/color-correction-schema';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { CorrectionCopy } from './color-correction-copy';
import type { CorrectionEdit } from './color-correction-panel-types';
import { CorrectionField } from './CorrectionField';
import { CorrectionGroup } from './CorrectionGroup';

type Props = {
  settings: AdvancedCorrectionSettings;
  edit: CorrectionEdit;
  copy: CorrectionCopy;
  locked: ReadonlySet<CorrectionKey>;
  setLock: (key: CorrectionKey, value: boolean) => void;
};

export function CorrectionBasicControls({ settings, edit, copy, locked, setLock }: Props) {
  function set(key: CorrectionKey, value: number) {
    edit({ ...settings, values: { ...settings.values, [key]: value } });
  }
  function reset(keys: readonly CorrectionKey[]) {
    const values = { ...settings.values };
    for (const key of keys) values[key] = 0;
    edit({ ...settings, values });
  }
  const group = (label: string, keys: readonly CorrectionKey[]) => (
    <CorrectionGroup label={label} copy={copy} reset={() => reset(keys)} open>
      {keys.map((key) => {
        const [min, max] = correctionRange(key);
        return (
          <CorrectionField
            key={key}
            label={copy[key]}
            value={settings.values[key]}
            min={min}
            max={max}
            step={key === 'exposure' ? 0.1 : 1}
            copy={copy}
            onChange={(value) => set(key, value)}
            onReset={() => set(key, 0)}
            locked={locked.has(key)}
            onLock={(value) => setLock(key, value)}
          />
        );
      })}
    </CorrectionGroup>
  );
  return (
    <>
      <CorrectionField
        label={copy.strength}
        value={settings.strength}
        min={0}
        max={100}
        step={1}
        copy={copy}
        onChange={(strength) => edit({ ...settings, strength })}
        onReset={() => edit({ ...settings, strength: 100 })}
      />
      {group(copy.light, correctionKeys.slice(0, 7))}
      {group(copy.color, correctionKeys.slice(7))}
    </>
  );
}
