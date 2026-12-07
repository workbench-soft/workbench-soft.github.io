import { useEffect, useRef, useState } from 'preact/hooks';
import {
  communityOwnerClient,
  type CommunityOwnerClient,
  type CommunitySubmission,
} from '../../kinetic/community-owner-client.ts';
import { communityText } from '../../shared/machine-community-summary.ts';
import type { CustomRevisionSummary } from '../../shared/machine-custom-revision-summary.ts';

export function useCommunityPublication(
  profileId: string,
  revision: CustomRevisionSummary,
  client?: CommunityOwnerClient,
) {
  const api = useRef(client ?? communityOwnerClient()).current;
  const [status, setStatus] = useState<'unknown' | 'disabled' | 'ready'>('unknown');
  const [listing, setListing] = useState<CommunitySubmission>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef<AbortController | undefined>(undefined);
  useEffect(
    () => () => {
      pending.current?.abort();
      pending.current = undefined;
    },
    [],
  );
  async function run(statusText: string, operation: (signal: AbortSignal) => Promise<void>) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage(statusText);
    try {
      await operation(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        // A write might have succeeded before a transport failure. Require a fresh status check.
        setStatus('unknown');
        setMessage(error instanceof Error ? error.message : 'Community request failed.');
      }
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }
  function refresh() {
    void run('Checking community publication status…', async (signal) => {
      const records = await api.list(profileId, signal);
      if (signal.aborted) return;
      const item = records?.find((entry) => entry.summary.revisionId === revision.revisionId);
      setListing(item ? { listingId: item.summary.listingId, state: item.state } : undefined);
      setStatus(records ? 'ready' : 'disabled');
      setMessage(records ? 'Publication status updated.' : 'Community publication is not enabled.');
    });
  }
  function submit() {
    if (status !== 'ready' || listing) return;
    void run('Submitting revision for review…', async (signal) => {
      communityText(revision.title, 80);
      communityText(revision.description, 400);
      const receipt = await api.submit(profileId, revision.revisionId, signal);
      if (signal.aborted) return;
      setListing(receipt);
      setMessage('Submission received. Check the current review status below.');
    });
  }
  function withdraw() {
    if (status !== 'ready' || !listing || listing.state === 'withdrawn') return;
    void run('Withdrawing community listing…', async (signal) => {
      await api.withdraw(profileId, listing.listingId, signal);
      if (signal.aborted) return;
      setListing({ ...listing, state: 'withdrawn' });
      setMessage('Community listing withdrawn. Your private revision is unchanged.');
    });
  }
  return { status, listing, busy, message, refresh, submit, withdraw };
}
