import { useId, useState } from 'preact/hooks';
import { isCustomShareMode } from '../../shared/machine-custom-share-mode.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { useCustomShare } from './use-custom-share.ts';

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
  return (
    <div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={controlsId}
        onClick={() => setExpanded((open) => !open)}
      >
        Manage mission sharing
      </button>
      <div id={controlsId} hidden={!expanded}>
        <p>Links grant access to this exact revision for seven days. The reference solution stays private.</p>
        <fieldset disabled={disabled || busy}>
          <legend>Share a verified revision</legend>
          <label>
            Revision to share
            <input
              type="text"
              value={revision}
              readOnly={fixedRevision}
              onInput={(event) => select(event.currentTarget.value)}
              maxLength={64}
            />
          </label>
          <label>
            Access mode
            <select
              value={mode}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (isCustomShareMode(value)) changeMode(value);
              }}
            >
              <option value="player">Player — build and test locally</option>
              <option value="viewer">Viewer — inspect only</option>
              <option value="editor">Editor — create a private remix</option>
            </select>
          </label>
          <div class="campaign-actions">
            <button type="button" disabled={!ready} onClick={() => void run()}>
              Generate or replace {mode} link
            </button>
            <button type="button" disabled={!ready} onClick={() => void run(true)}>
              Revoke {mode} link
            </button>
          </div>
        </fieldset>
        <output aria-live="polite">{message}</output>
        {link && (
          <div>
            <label>
              Copy this {mode} link
              <input type="text" readOnly value={link.url} onFocus={(event) => event.currentTarget.select()} />
            </label>
            <p>Expires {new Date(link.expiresAt).toLocaleString()}.</p>
            <p>Keep this link somewhere safe. It is not stored in plain text on the server.</p>
          </div>
        )}
      </div>
    </div>
  );
}
