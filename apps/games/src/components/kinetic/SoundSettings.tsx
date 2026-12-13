import type { SoundChannel, SoundLevels } from '../../kinetic/sound-settings.ts';
import type { SoundStatus } from '../../kinetic/sound-status.ts';
import { SoundChannelInput } from './SoundChannel.tsx';
import { SoundFeedback } from './SoundFeedback.tsx';
import { workbenchControlsCopy } from './workbench-controls-copy.ts';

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
  { key: 'master', id: 'sound-volume', help: 'masterHelp' },
  { key: 'effects', id: 'sound-effects-volume', help: 'effectsHelp' },
  { key: 'music', id: 'sound-music-volume', help: 'musicHelp' },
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
  const t = workbenchControlsCopy();
  return (
    <fieldset class="sound-settings" aria-describedby="sound-status sound-save-status" lang={t.lang}>
      <legend>{t.sound}</legend>
      <div class="sound-toggle-row">
        <button
          id="sound"
          type="button"
          aria-label={t.sound}
          aria-pressed={enabled}
          disabled={!available}
          onClick={onToggle}
        >
          {t.sound}
        </button>
        <span class="sound-enabled" aria-hidden="true">
          {enabled ? t.on : t.off}
        </span>
      </div>
      {channels.map(({ key, id, help }) => (
        <SoundChannelInput
          id={id}
          label={t[key]}
          help={t[help]}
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
          {t.preview}
        </button>
        {retry && (
          <button id="sound-retry" type="button" onClick={onRetry}>
            {t.retry}
          </button>
        )}
      </div>
      <p id="sound-preview-help" class="sound-help">
        {t.previewHelp}
      </p>
    </fieldset>
  );
}
