import { useEffect, useRef, useState } from 'preact/hooks';
import { customShareClient, type CustomShareClient } from '../../kinetic/custom-share-client.ts';
import type { CustomShareMode } from '../../shared/machine-custom-share-mode.ts';
import { customShareLink, validCustomRevisionId } from '../../kinetic/custom-share-address.ts';

export function useCustomShare(profileId: string, initialRevision = '', client?: CustomShareClient) {
  const api = useRef(client ?? customShareClient()).current;
  const [revision, setRevision] = useState(initialRevision);
  const [mode, setMode] = useState<CustomShareMode>('player');
  const [link, setLink] = useState<{ url: string; expiresAt: number }>();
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
  function select(value: string) {
    if (pending.current) return;
    setRevision(value.trim());
    setLink(undefined);
    setMessage('');
  }
  function changeMode(next: CustomShareMode) {
    if (pending.current) return;
    setMode(next);
    setLink(undefined);
    setMessage('');
  }

  async function run(revoke = false) {
    if (pending.current || !validCustomRevisionId(revision)) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setLink(undefined);
    setMessage(revoke ? 'Revoking access…' : 'Generating ' + mode + ' link…');
    try {
      if (revoke) {
        if (mode === 'viewer') await api.revoke(profileId, revision, controller.signal, mode);
        else await api.revoke(profileId, revision, controller.signal);
        if (!controller.signal.aborted) setMessage('Link revoked. Previously downloaded copies remain.');
      } else {
        const result =
          mode === 'viewer'
            ? await api.issue(profileId, revision, controller.signal, mode)
            : await api.issue(profileId, revision, controller.signal);
        if (controller.signal.aborted) return;
        setLink({ url: customShareLink(location.origin, result.code), expiresAt: result.expiresAt });
        setMessage('Link ready. Any previous link for this revision and mode is now invalid.');
      }
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Unable to update access.');
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }
  return { revision, mode, link, busy, message, ready: validCustomRevisionId(revision), select, changeMode, run };
}
