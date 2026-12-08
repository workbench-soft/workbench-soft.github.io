import { useEffect, useRef, useState } from 'preact/hooks';
import type { CustomPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { readCustomPublicationFiles } from '../../kinetic/custom-publication-files.ts';

export function useCustomPublication(profileId: string, client: CustomPublicationClient) {
  const [draft, setDraft] = useState<File>();
  const [attempt, setAttempt] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [revision, setRevision] = useState<string>();
  const pending = useRef<AbortController | undefined>(undefined);
  useEffect(
    () => () => {
      const active = pending.current;
      pending.current = undefined;
      active?.abort();
    },
    [],
  );
  function select(which: 'draft' | 'attempt', file?: File) {
    if (pending.current) return;
    (which === 'draft' ? setDraft : setAttempt)(file);
    setMessage('');
    setRevision(undefined);
  }
  async function submit() {
    if (!draft || !attempt || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setRevision(undefined);
    setMessage('Checking the two mission files…');
    try {
      const submission = await readCustomPublicationFiles(draft, attempt);
      controller.signal.throwIfAborted();
      setMessage('Server is replaying your player attempt…');
      const result = await client.submit(profileId, submission, controller.signal);
      if (pending.current !== controller || controller.signal.aborted) return;
      setRevision(result.revisionId);
      setMessage(result.kind === 'existing' ? 'Verified revision already exists.' : 'Verified private revision saved.');
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Verification failed.');
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }
  function cancel() {
    pending.current?.abort();
    pending.current = undefined;
    setBusy(false);
    setMessage('Stopped waiting. The server may still finish verification; retry after the cooldown.');
  }
  return { ready: !!draft && !!attempt, busy, message, revision, select, submit, cancel };
}
