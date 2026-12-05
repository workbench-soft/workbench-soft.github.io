type Props = { active: boolean; total: number; showAll: () => void };

export function LessonPartsNotice({ active, total, showAll }: Props) {
  if (!active) return null;
  return (
    <p class="library-availability-help">
      These are the parts used in your current practice.{' '}
      <button type="button" onClick={showAll}>
        Show all {total} parts
      </button>
    </p>
  );
}
