type Props = { enabled: boolean; onChange: (enabled: boolean) => void };

export function ShortcutSettings({ enabled, onChange }: Props) {
  return (
    <label class="shortcut-setting">
      <input
        id="keyboard-shortcuts"
        type="checkbox"
        checked={enabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      Canvas keyboard shortcuts
    </label>
  );
}
