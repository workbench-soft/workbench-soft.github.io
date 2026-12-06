type Props = { active: boolean; enabled: boolean; onSelect: () => void };

export function LinkTool({ active, enabled, onSelect }: Props) {
  return (
    <button id="link" aria-pressed={active} disabled={!enabled} onClick={onSelect}>
      ＋ Connect parts
    </button>
  );
}
