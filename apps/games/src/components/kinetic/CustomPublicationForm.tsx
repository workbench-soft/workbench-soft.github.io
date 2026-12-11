import type { CustomPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { CustomShareControls } from './CustomShareControls.tsx';
import { useCustomPublication } from './use-custom-publication.ts';
import { customPublicationCopy } from '../../kinetic/custom-publication-copy.ts';

type Props = { profileId: string; client: CustomPublicationClient };
export function CustomPublicationForm({ profileId, client }: Props) {
  const { ready, busy, message, revision, select, submit, cancel } = useCustomPublication(profileId, client);
  const t = customPublicationCopy();
  return (
    <details class="custom-publication-disclosure" lang={t.lang}>
      <summary>{t.summary}</summary>
      <p>{t.intro}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <fieldset disabled={busy}>
          <legend>{t.legend}</legend>
          <label>
            {t.draft}
            <input
              type="file"
              accept=".json,application/json"
              required
              onChange={(event) => select('draft', event.currentTarget.files?.[0])}
            />
          </label>
          <label>
            {t.attempt}
            <input
              type="file"
              accept=".json,application/json"
              required
              onChange={(event) => select('attempt', event.currentTarget.files?.[0])}
            />
          </label>
          <button type="submit" disabled={!ready}>
            {t.submit}
          </button>
        </fieldset>
        {busy && (
          <button type="button" onClick={cancel}>
            {t.stop}
          </button>
        )}
      </form>
      <output aria-live="polite">{message}</output>
      {revision && (
        <label>
          {t.revisionId}
          <input type="text" readOnly value={revision} />
        </label>
      )}
      <p>{t.note}</p>
      <CustomShareControls
        key={revision ?? 'manual'}
        profileId={profileId}
        initialRevision={revision}
        disabled={busy}
      />
    </details>
  );
}
