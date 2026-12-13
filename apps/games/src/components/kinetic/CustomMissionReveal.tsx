import { revealCopy } from '../../kinetic/custom-reveal-copy.ts';
import type { CustomReveal } from '../../shared/machine-custom-reveal.ts';

const choice = (value: string): CustomReveal | undefined =>
  value === 'hint' || value === 'solution' ? value : undefined;

type Props = { reveal?: CustomReveal; onChange: (reveal?: CustomReveal) => void };
export function CustomMissionReveal({ reveal, onChange }: Props) {
  const text = revealCopy();
  return (
    <fieldset lang={text.lang}>
      <legend>{text.legend}</legend>
      <label>
        {text.label}
        <select value={reveal ?? ''} onChange={(event) => onChange(choice(event.currentTarget.value))}>
          <option value="">{text.none}</option>
          <option value="hint">{text.hint}</option>
          <option value="solution">{text.solution}</option>
        </select>
      </label>
      <p>{text.help}</p>
    </fieldset>
  );
}
