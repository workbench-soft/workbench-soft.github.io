import type { CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { CommunityPublicationControls } from './CommunityPublicationControls.tsx';
import { CustomShareControls } from './CustomShareControls.tsx';
import { useCustomRevisionLibrary } from './use-custom-revision-library.ts';
import { CustomRevisionVersion } from './CustomRevisionVersion.tsx';
import { lineageCopy } from '../../kinetic/custom-lineage-copy.ts';

type Props = { profileId: string; client?: CustomRevisionClient; shareClient?: CustomShareClient };
export function CustomRevisionLibrary({ profileId, client, shareClient }: Props) {
  const { revisions, selected, setSelected, busy, message, refresh, download } = useCustomRevisionLibrary(
    profileId,
    client,
  );
  const current = revisions?.find((item) => item.revisionId === selected);
  const earlier = revisions?.find((item) => item.revisionId === current?.previousRevisionId);
  const lineage = lineageCopy();
  return (
    <details class="custom-publication-disclosure">
      <summary>Your verified private missions</summary>
      <p>Find previously verified revisions by name. Nothing is shared until you generate a player link.</p>
      <button type="button" disabled={busy} onClick={refresh}>
        {revisions ? 'Refresh private mission library' : 'Load saved revisions'}
      </button>
      <output aria-live="polite">{message}</output>
      {!!revisions?.length && (
        <label>
          Select a saved revision
          <select value={selected} disabled={busy} onChange={(event) => setSelected(event.currentTarget.value)}>
            {revisions.map((item) => (
              <option key={item.revisionId} value={item.revisionId}>
                {item.title} · {item.revisionId.slice(0, 12)}
              </option>
            ))}
          </select>
        </label>
      )}
      {current && (
        <section aria-label="Selected private revision">
          <h4>{current.title}</h4>
          <p>{current.description}</p>
          <p>Player part budget: {current.budget}</p>
          {current.previousRevisionId && (
            <p lang={lineage.lang}>
              {lineage.format('earlier', {
                name: (earlier?.title ?? '') + ' · ' + current.previousRevisionId.slice(0, 12),
              })}
            </p>
          )}
          <button type="button" disabled={busy} onClick={download}>
            Download player challenge
          </button>
          <CustomShareControls
            key={current.revisionId}
            profileId={profileId}
            initialRevision={current.revisionId}
            fixedRevision
            disabled={busy}
            client={shareClient}
          />
          <CustomRevisionVersion
            key={'version-' + current.revisionId}
            revisionId={current.revisionId}
            disabled={busy}
          />
          <CommunityPublicationControls
            key={'community-' + current.revisionId}
            profileId={profileId}
            revision={current}
            disabled={busy}
          />
        </section>
      )}
    </details>
  );
}
