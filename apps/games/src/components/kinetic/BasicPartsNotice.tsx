import { basicPartsCopy } from '../../kinetic/basic-parts-copy.ts';

type Props = { active: boolean; total: number; onSwitch: () => void };

export function BasicPartsNotice({ active, total, onSwitch }: Props) {
  const copy = basicPartsCopy();
  return (
    <div class="basic-parts-notice" lang={copy.lang}>
      <button id="basic-collection-toggle" type="button" onClick={onSwitch}>
        {active ? copy.all + ' (' + total + ')' : copy.basic}
      </button>
      {active && <p>{copy.hint}</p>}
    </div>
  );
}
