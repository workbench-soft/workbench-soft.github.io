import { useEffect, useRef, useState } from 'preact/hooks';
import { customRevisionClient, type CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import { downloadPlayerMission } from '../../kinetic/custom-mission-draft-file.ts';
import type { CustomRevisionSummary } from '../../shared/machine-custom-revision-summary.ts';

export function useCustomRevisionLibrary(profileId: string, client?: CustomRevisionClient) {
  const api = useRef(client ?? customRevisionClient()).current;
  const [revisions, setRevisions] = useState<CustomRevisionSummary[]>();
  const [selected, setSelected] = useState('');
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
  async function run(work: (signal: AbortSignal) => Promise<void>, status: string) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage(status);
    try {
      await work(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted)
        setMessage(error instanceof Error ? error.message : 'Private mission library unavailable.');
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }
  function refresh() {
    setSelected('');
    setRevisions(undefined);
    void run(async (signal) => {
      const items = await api.list(profileId, signal);
      if (signal.aborted) return;
      setRevisions(items);
      setSelected(items[0]?.revisionId ?? '');
      setMessage(items.length ? items.length + ' verified revisions loaded.' : 'No verified private missions yet.');
    }, 'Loading saved revisions…');
  }
  function download() {
    if (!selected) return;
    void run(async (signal) => {
      const challenge = await api.read(profileId, selected, signal);
      if (signal.aborted) return;
      downloadPlayerMission(challenge);
      setMessage('Player challenge downloaded without the private reference.');
    }, 'Loading selected mission…');
  }
  return { revisions, selected, setSelected, busy, message, refresh, download };
}
