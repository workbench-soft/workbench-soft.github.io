import type { SoundChannel, SoundLevels } from '../../kinetic/sound-settings.ts';
import type { SoundStatus } from '../../kinetic/sound-status.ts';
import { SoundChannelInput } from './SoundChannel.tsx';
import { SoundFeedback } from './SoundFeedback.tsx';

type Props = {
  enabled: boolean;
  available: boolean;
  levels: SoundLevels;
  status: SoundStatus;
  saved: boolean;
  onToggle: () => void;
  onLevel: (channel: SoundChannel, value: number) => void;
  onRetry: () => void;
  onPreview: () => void;
};
const channels = [
  { key: 'master', id: 'sound-volume', label: 'Master volume', help: 'Overall output' },
  { key: 'effects', id: 'sound-effects-volume', label: 'Effects volume', help: 'Impacts, devices and feedback' },
  { key: 'music', id: 'sound-music-volume', label: 'Music volume', help: 'Optional music during runs' },
] as const;

export function SoundSettings({
  enabled,
  available,
  levels,
  status,
  saved,
  onToggle,
  onLevel,
  onRetry,
  onPreview,
}: Props) {
  const preview =
    available && enabled && levels.master > 0 && levels.effects > 0 && ['waiting', 'ready'].includes(status);
  const retry = status === 'failed' || status === 'interrupted';
  return (
    <fieldset class="sound-settings" aria-describedby="sound-status sound-save-status">
      <legend>Sound</legend>
      <div class="sound-toggle-row">
        <button
          id="sound"
          type="button"
          aria-label="Sound"
          aria-pressed={enabled}
          disabled={!available}
          onClick={onToggle}
        >
          Sound
        </button>
        <span class="sound-enabled" aria-hidden="true">
          {enabled ? 'On' : 'Off'}
        </span>
      </div>
      {channels.map(({ key, ...channel }) => (
        <SoundChannelInput
          {...channel}
          key={key}
          value={levels[key]}
          available={available}
          onLevel={(value) => onLevel(key, value)}
        />
      ))}
      <SoundFeedback status={status} levels={levels} saved={saved} />
      <div class="sound-actions">
        <button
          id="sound-preview"
          type="button"
          disabled={!preview}
          onClick={onPreview}
          aria-describedby="sound-preview-help"
        >
          Preview sound
        </button>
        {retry && (
          <button id="sound-retry" type="button" onClick={onRetry}>
            Retry sound
          </button>
        )}
      </div>
      <p id="sound-preview-help" class="sound-help">
        Preview uses Master and Effects. Sound pauses when you leave this tab.
      </p>
    </fieldset>
  );
}
