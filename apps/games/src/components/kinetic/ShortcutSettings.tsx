import { workbenchControlsCopy } from './workbench-controls-copy.ts';

type Props = { enabled: boolean; onChange: (enabled: boolean) => void };

export function ShortcutSettings({ enabled, onChange }: Props) {
  const t = workbenchControlsCopy();
  return (
    <label class="shortcut-setting" lang={t.lang}>
      <input
        id="keyboard-shortcuts"
        type="checkbox"
        checked={enabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      {t.shortcuts}
    </label>
  );
}
