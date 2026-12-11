import { useState } from 'preact/hooks';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';
import type { CustomRevisionSummary } from '../../shared/machine-custom-revision-summary.ts';
import { useCommunityPublication } from './use-community-publication.ts';
import { communityPublicationCopy } from '../../kinetic/community-publication-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { profileId: string; revision: CustomRevisionSummary; disabled?: boolean; client?: CommunityOwnerClient };
export function CommunityPublicationControls({ profileId, revision, disabled, client }: Props) {
  const { status, listing, busy, message, refresh, submit, withdraw } = useCommunityPublication(
    profileId,
    revision,
    client,
  );
  const [consent, setConsent] = useState(false);
  const [confirmWithdrawal, setConfirmWithdrawal] = useState(false);
  const locked = disabled || busy;
  const t = communityPublicationCopy();
  return (
    <details>
      <summary>{t.summary}</summary>
      <p>{t.intro}</p>
      <button
        type="button"
        disabled={locked}
        onClick={() => {
          setConsent(false);
          setConfirmWithdrawal(false);
          refresh();
        }}
      >
        {status === 'unknown' ? t.check : t.refresh}
      </button>
      <output aria-live="polite">{message}</output>
      {status === 'ready' && (
        <>
          <p>{fill(t.status, { state: listing ? t.states[listing.state] : t.private })}</p>
          {listing && (listing.state === 'rejected' || listing.state === 'withdrawn') && <p>{t.expiry}</p>}
          {!listing && (
            <fieldset disabled={locked}>
              <legend>{t.confirmLegend}</legend>
              <p>{revision.title}</p>
              <p>{revision.description}</p>
              <p>{t.approvalNote}</p>
              <label>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.currentTarget.checked)}
                />
                {t.consent}
              </label>
              <button type="button" disabled={!consent} onClick={submit}>
                {t.submit}
              </button>
            </fieldset>
          )}
          {listing && listing.state !== 'withdrawn' && (
            <fieldset disabled={locked}>
              <legend>{t.removeLegend}</legend>
              <p>{t.withdrawNote}</p>
              <label>
                <input
                  type="checkbox"
                  checked={confirmWithdrawal}
                  onChange={(event) => setConfirmWithdrawal(event.currentTarget.checked)}
                />
                {t.confirmWithdraw}
              </label>
              <button type="button" disabled={!confirmWithdrawal} onClick={withdraw}>
                {t.withdraw}
              </button>
            </fieldset>
          )}
        </>
      )}
    </details>
  );
}
