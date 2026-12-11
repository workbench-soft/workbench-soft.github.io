import { useId, useState } from 'preact/hooks';
import { isCustomShareMode } from '../../shared/machine-custom-share-mode.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { useCustomShare } from './use-custom-share.ts';
import { customShareCopy } from '../../kinetic/custom-share-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = {
  profileId: string;
  initialRevision?: string;
  fixedRevision?: boolean;
  disabled?: boolean;
  client?: CustomShareClient;
};
export function CustomShareControls({ profileId, initialRevision, fixedRevision, disabled, client }: Props) {
  const { revision, mode, link, busy, message, ready, select, changeMode, run } = useCustomShare(
    profileId,
    initialRevision,
    client,
  );
  const [expanded, setExpanded] = useState(false);
  const controlsId = useId();
  const t = customShareCopy();
  const named = { mode: t.modes[mode] };
  return (
    <div lang={t.lang}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={controlsId}
        onClick={() => setExpanded((open) => !open)}
      >
        {t.manage}
      </button>
      <div id={controlsId} hidden={!expanded}>
        <p>{t.note}</p>
        <fieldset disabled={disabled || busy}>
          <legend>{t.legend}</legend>
          <label>
            {t.revision}
            <input
              type="text"
              value={revision}
              readOnly={fixedRevision}
              onInput={(event) => select(event.currentTarget.value)}
              maxLength={64}
            />
          </label>
          <label>
            {t.mode}
            <select
              value={mode}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (isCustomShareMode(value)) changeMode(value);
              }}
            >
              <option value="player">{t.options.player}</option>
              <option value="viewer">{t.options.viewer}</option>
              <option value="editor">{t.options.editor}</option>
            </select>
          </label>
          <div class="campaign-actions">
            <button type="button" disabled={!ready} onClick={() => void run()}>
              {fill(t.generate, named)}
            </button>
            <button type="button" disabled={!ready} onClick={() => void run(true)}>
              {fill(t.revoke, named)}
            </button>
          </div>
        </fieldset>
        <output aria-live="polite">{message}</output>
        {link && (
          <div>
            <label>
              {fill(t.copy, named)}
              <input type="text" readOnly value={link.url} onFocus={(event) => event.currentTarget.select()} />
            </label>
            <p>{fill(t.expires, { time: new Date(link.expiresAt).toLocaleString(t.lang) })}</p>
            <p>{t.keep}</p>
          </div>
        )}
      </div>
    </div>
  );
}
