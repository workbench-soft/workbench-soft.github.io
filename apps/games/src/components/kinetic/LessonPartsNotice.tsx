import { countText } from './count-text.ts';
import { libraryCopy } from './library-copy.ts';

type Props = { active: boolean; total: number; showAll: () => void };

export function LessonPartsNotice({ active, total, showAll }: Props) {
  if (!active) return null;
  const t = libraryCopy();
  return (
    <p class="library-availability-help" lang={t.lang}>
      {t.lessonParts}{' '}
      <button type="button" onClick={showAll}>
        {countText(t.lang, total, t.showAll)}
      </button>
    </p>
  );
}
