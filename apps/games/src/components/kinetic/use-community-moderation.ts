import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { CommunityModerationClient, ModerationDecision } from '../../kinetic/community-moderation-client.ts';
import type { ReviewItem } from '../../kinetic/community-moderation-schema.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';

export function useCommunityModeration(profileId: string, api: CommunityModerationClient) {
  const [status, setStatus] = useState<'loading' | 'disabled' | 'ready' | 'error'>('loading');
  const [queue, setQueue] = useState<ReviewItem[]>([]);
  const [selection, setSelection] = useState<{ review: ReviewItem; challenge: PlayerChallenge }>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  const run = useCallback(async (operation: (signal: AbortSignal) => Promise<void>, text: string) => {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage(text);
    try {
      await operation(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        setSelection(undefined);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Community review request failed.');
      }
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }, []);
  const refresh = useCallback(() => {
    setSelection(undefined);
    void run(async (signal) => {
      const listings = await api.list(profileId, signal);
      if (signal.aborted) return;
      setQueue(listings ?? []);
      setStatus(listings ? 'ready' : 'disabled');
      setMessage('');
    }, 'Loading review queue…');
  }, [api, profileId, run]);
  useEffect(() => {
    refresh();
    return () => {
      pending.current?.abort();
      pending.current = undefined;
    };
  }, [refresh]);
  function inspect(item: ReviewItem) {
    if (status !== 'ready' || pending.current) return;
    void run(async (signal) => {
      const snapshot = await api.inspect(profileId, item, signal);
      if (signal.aborted) return;
      setSelection(snapshot);
      setMessage('');
    }, 'Checking immutable mission revision…');
  }
  function decide(decision: ModerationDecision) {
    if (status !== 'ready' || !selection || pending.current) return;
    const item = selection.review;
    void run(async (signal) => {
      await api.decide(profileId, item, decision, signal);
      if (signal.aborted) return;
      setQueue((items) => items.filter((entry) => entry.summary.listingId !== item.summary.listingId));
      setSelection(undefined);
      setMessage(
        decision === 'approved'
          ? 'Mission approved for the community catalog.'
          : 'Mission rejected. It remains private.',
      );
    }, 'Submitting review decision…');
  }
  return { status, queue, selection, busy, message, refresh, inspect, decide, close: () => setSelection(undefined) };
}
