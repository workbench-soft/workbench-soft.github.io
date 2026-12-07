import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';

type Props = {
  options: CustomDraftOptions;
  onChange: (options: CustomDraftOptions) => void;
};

export function CustomMissionDraftFields({ options, onChange }: Props) {
  return (
    <>
      {(['title', 'description', 'hint'] as const).map((key) => (
        <label key={key}>
          {key === 'title' ? 'Mission title' : key === 'description' ? 'Description' : 'Optional hint'}
          <input
            required={key !== 'hint'}
            maxLength={key === 'title' ? 80 : key === 'description' ? 400 : 200}
            value={options[key]}
            onInput={(event) => onChange({ ...options, [key]: event.currentTarget.value })}
          />
        </label>
      ))}
      {(['x', 'y'] as const).map((axis) => (
        <label key={axis}>
          Destination {axis.toUpperCase()} (px)
          <input
            type="number"
            required
            min={-8192}
            max={8192}
            step="any"
            value={Number.isFinite(options[axis]) ? options[axis] : ''}
            onInput={(event) => onChange({ ...options, [axis]: event.currentTarget.valueAsNumber })}
          />
        </label>
      ))}
    </>
  );
}
