import { useState } from 'preact/hooks';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';
import type { CommunityState } from '../../shared/machine-community-rules.ts';
import type { CustomRevisionSummary } from '../../shared/machine-custom-revision-summary.ts';
import { useCommunityPublication } from './use-community-publication.ts';

const labels: Record<CommunityState, string> = {
  pending: 'Awaiting moderator review',
  approved: 'Approved — visible in community',
  flagged: 'Hidden pending further review',
  rejected: 'Rejected — not public',
  withdrawn: 'Withdrawn — not public',
};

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
  return (
    <details>
      <summary>Publish to community</summary>
      <p>Only the selected immutable revision is reviewed. Private references and hints stay private.</p>
      <button
        type="button"
        disabled={locked}
        onClick={() => {
          setConsent(false);
          setConfirmWithdrawal(false);
          refresh();
        }}
      >
        {status === 'unknown' ? 'Check community status' : 'Refresh community status'}
      </button>
      <output aria-live="polite">{message}</output>
      {status === 'ready' && (
        <>
          <p>Community status: {listing ? labels[listing.state] : 'Private — not submitted'}</p>
          {listing && (listing.state === 'rejected' || listing.state === 'withdrawn') && (
            <p>Community review records expire after 30 days. Submitting again then creates a new review.</p>
          )}
          {!listing && (
            <fieldset disabled={locked}>
              <legend>Confirm public submission</legend>
              <p>{revision.title}</p>
              <p>{revision.description}</p>
              <p>Approval makes this exact challenge and its title and description visible to anyone.</p>
              <label>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.currentTarget.checked)}
                />
                I reviewed the public text and want to submit this revision.
              </label>
              <button type="button" disabled={!consent} onClick={submit}>
                Submit for community review
              </button>
            </fieldset>
          )}
          {listing && listing.state !== 'withdrawn' && (
            <fieldset disabled={locked}>
              <legend>Remove community access</legend>
              <p>
                Withdrawal immediately hides this listing. Its community copy and review history are removed after 30
                days. Previously downloaded challenges cannot be recalled.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={confirmWithdrawal}
                  onChange={(event) => setConfirmWithdrawal(event.currentTarget.checked)}
                />
                Confirm withdrawal of this listing.
              </label>
              <button type="button" disabled={!confirmWithdrawal} onClick={withdraw}>
                Withdraw community listing
              </button>
            </fieldset>
          )}
        </>
      )}
    </details>
  );
}
