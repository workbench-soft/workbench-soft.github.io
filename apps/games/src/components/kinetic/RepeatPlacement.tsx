import { placementModeCopy } from '../../kinetic/placement-mode-copy.ts';

type Props = { repeat: boolean; onChange: (repeat: boolean) => void };

export function RepeatPlacement({ repeat, onChange }: Props) {
  const copy = placementModeCopy();
  return (
    <label class="repeat-placement" htmlFor="repeat-placement" lang={copy.lang}>
      <input
        type="checkbox"
        id="repeat-placement"
        checked={repeat}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      {copy.repeat}
    </label>
  );
}
