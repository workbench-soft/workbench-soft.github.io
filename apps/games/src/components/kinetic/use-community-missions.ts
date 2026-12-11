import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { CommunityClient } from '../../kinetic/community-client.ts';
import type { CommunitySummary } from '../../shared/machine-community-summary.ts';
import type { ReportReason } from '../../shared/machine-community-rules.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { communityBrowserCopy } from '../../kinetic/community-browser-copy.ts';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';

export function useCommunityMissions(api: CommunityClient, profileId?: string) {
  const [state, setState] = useState<'loading' | 'ready' | 'disabled' | 'error'>('loading');
  const [listings, setListings] = useState<CommunitySummary[]>([]);
  const [session, setSession] = useState<{ challenge: PlayerChallenge; revisionId: string }>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef<AbortController | undefined>(undefined);
  const t = communityBrowserCopy();
  const run = useCallback(async (work: (signal: AbortSignal) => Promise<void>, error: () => void) => {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    try {
      await work(controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setMessage(customErrorText(cause));
        error();
      }
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }, []);
  const refresh = useCallback(() => {
    void run(
      async (signal) => {
        const data = await api.list(signal);
        if (signal.aborted) return;
        setListings(data ?? []);
        setState(data ? 'ready' : 'disabled');
        setMessage('');
      },
      () => setState('error'),
    );
  }, [api, run]);
  useEffect(() => {
    refresh();
    return () => {
      pending.current?.abort();
      pending.current = undefined;
    };
  }, [refresh]);
  function open(summary: CommunitySummary) {
    setMessage(t.opening);
    void run(
      async (signal) => {
        const challenge = await api.read(summary, signal);
        if (signal.aborted) return;
        setSession({ challenge, revisionId: summary.revisionId });
        setMessage('');
      },
      () => undefined,
    );
  }
  function report(summary: CommunitySummary, reason: ReportReason) {
    if (!profileId || pending.current) return;
    setMessage(t.reporting);
    void run(
      async (signal) => {
        const result = await api.report(profileId, summary.listingId, reason, signal);
        if (signal.aborted) return;
        if (result !== 'capacity') setListings((items) => items.filter((item) => item.listingId !== summary.listingId));
        setMessage(t.result[result]);
      },
      () => undefined,
    );
  }
  return { state, listings, session, busy, message, refresh, open, report, close: () => setSession(undefined) };
}
