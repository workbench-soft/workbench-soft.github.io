import type { SoundChannel, SoundLevels } from '../../kinetic/sound-settings.ts';

type Props = {
  enabled: boolean;
  available: boolean;
  levels: SoundLevels;
  onToggle: () => void;
  onLevel: (channel: SoundChannel, value: number) => void;
};
const channels = [
  { key: 'master', id: 'sound-volume', label: 'Master' },
  { key: 'effects', id: 'sound-effects-volume', label: 'Effects' },
  { key: 'music', id: 'sound-music-volume', label: 'Music' },
] as const;

export function SoundSettings({ enabled, available, levels, onToggle, onLevel }: Props) {
  return (
    <fieldset class="sound-settings" aria-describedby="sound-help">
      <legend>Sound</legend>
      <button
        id="sound"
        type="button"
        aria-label="Sound"
        aria-pressed={enabled}
        disabled={!available}
        onClick={onToggle}
      >
        Sound: {enabled ? 'on' : 'off'}
      </button>
      {channels.map(({ key, id, label }) => (
        <div class="sound-channel" key={key}>
          <label class="field" htmlFor={id}>
            {label} <span>{levels[key]}%</span>
          </label>
          <input
            id={id}
            type="range"
            min="0"
            max="100"
            step="5"
            value={levels[key]}
            aria-label={label + ' volume'}
            aria-valuetext={levels[key] + '%'}
            disabled={!available}
            onInput={(event) => onLevel(key, Number(event.currentTarget.value))}
          />
        </div>
      ))}
      <p id="sound-help" class="sound-help">
        {available
          ? 'Saved on this device. Music plays during runs. Sound also pauses when you leave this tab.'
          : 'Audio is unavailable in this browser. You can still use every workshop control.'}
      </p>
    </fieldset>
  );
}
