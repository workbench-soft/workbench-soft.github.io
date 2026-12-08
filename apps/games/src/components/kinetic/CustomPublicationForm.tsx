import type { CustomPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { CustomShareControls } from './CustomShareControls.tsx';
import { useCustomPublication } from './use-custom-publication.ts';

type Props = { profileId: string; client: CustomPublicationClient };
export function CustomPublicationForm({ profileId, client }: Props) {
  const { ready, busy, message, revision, select, submit, cancel } = useCustomPublication(profileId, client);
  return (
    <details class="custom-publication-disclosure">
      <summary>Verify and save a private mission revision</summary>
      <p>
        Export your private mission draft, solve its player challenge, then export your attempt. Submit both files to
        your current profile for server verification. The reference is stored privately, not shared with other players.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <fieldset disabled={busy}>
          <legend>Mission and completed construction</legend>
          <label>
            Private mission draft file
            <input
              type="file"
              accept=".json,application/json"
              required
              onChange={(event) => select('draft', event.currentTarget.files?.[0])}
            />
          </label>
          <label>
            Exported player attempt file
            <input
              type="file"
              accept=".json,application/json"
              required
              onChange={(event) => select('attempt', event.currentTarget.files?.[0])}
            />
          </label>
          <button type="submit" disabled={!ready}>
            Verify and save to my profile
          </button>
        </fieldset>
        {busy && (
          <button type="button" onClick={cancel}>
            Stop waiting
          </button>
        )}
      </form>
      <output aria-live="polite">{message}</output>
      {revision && (
        <label>
          Verified private revision ID
          <input type="text" readOnly value={revision} />
        </label>
      )}
      <p>This saves a private, immutable revision. It does not automatically share it or award campaign credit.</p>
      <CustomShareControls
        key={revision ?? 'manual'}
        profileId={profileId}
        initialRevision={revision}
        disabled={busy}
      />
    </details>
  );
}
