import { libraryCopy } from './library-copy.ts';

type Props = { active: boolean; enabled: boolean; onSelect: () => void };

export function LinkTool({ active, enabled, onSelect }: Props) {
  const t = libraryCopy();
  return (
    <button id="link" aria-pressed={active} disabled={!enabled} onClick={onSelect} lang={t.lang}>
      {t.connect}
    </button>
  );
}
