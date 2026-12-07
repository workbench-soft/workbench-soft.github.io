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
  const { revision, link, busy, message, ready, select, run } = useCustomShare(profileId, initialRevision, client);
  return (
    <details>
      <summary>Manage player sharing</summary>
      <p>Anyone with the link can play this exact revision for seven days. The reference solution stays private.</p>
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
        <div class="campaign-actions">
          <button type="button" disabled={!ready} onClick={() => void run()}>
            Generate or replace player link
          </button>
          <button type="button" disabled={!ready} onClick={() => void run(true)}>
            Revoke player link
          </button>
        </div>
      </fieldset>
      <output aria-live="polite">{message}</output>
      {link && (
        <div>
          <label>
            Copy this player link
            <input type="text" readOnly value={link.url} onFocus={(event) => event.currentTarget.select()} />
          </label>
          <p>Expires {new Date(link.expiresAt).toLocaleString()}.</p>
          <p>Keep this link somewhere safe. It is not stored in plain text on the server.</p>
        </div>
      )}
    </details>
  );
}
