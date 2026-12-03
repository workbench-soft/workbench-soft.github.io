type Props = {
  enabled: boolean;
  available: boolean;
  volume: number;
  onToggle: () => void;
  onVolume: (volume: number) => void;
};

export function SoundSettings({ enabled, available, volume, onToggle, onVolume }: Props) {
  return (
    <>
      <button id="sound" aria-label="Sound effects" aria-pressed={enabled} disabled={!available} onClick={onToggle}>
        Sound effects: {enabled ? 'on' : 'off'}
      </button>
      <label class="field" htmlFor="sound-volume">
        Volume <span>{volume}%</span>
      </label>
      <input
        id="sound-volume"
        type="range"
        min="0"
        max="100"
        step="5"
        value={volume}
        aria-label="Sound volume"
        aria-valuetext={volume + '%'}
        disabled={!available}
        onInput={(event) => onVolume(Number(event.currentTarget.value))}
      />
    </>
  );
}
