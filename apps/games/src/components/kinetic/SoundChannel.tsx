import { workbenchControlsCopy } from './workbench-controls-copy.ts';

type Props = {
  id: string;
  label: string;
  help: string;
  value: number;
  available: boolean;
  onLevel: (value: number) => void;
};

export function SoundChannelInput({ id, label, help, value, available, onLevel }: Props) {
  return (
    <div class="sound-channel">
      <div class="sound-channel-heading">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} aria-hidden="true">
          {value}%
        </output>
      </div>
      <input
        id={id}
        type="range"
        min="0"
        max="100"
        step="5"
        value={value}
        aria-label={label}
        aria-valuetext={value === 0 ? workbenchControlsCopy().mutedValue : value + '%'}
        aria-describedby={id + '-help'}
        disabled={!available}
        onInput={(event) => onLevel(Number(event.currentTarget.value))}
      />
      <p id={id + '-help'} class="sound-help">
        {help}
      </p>
    </div>
  );
}
