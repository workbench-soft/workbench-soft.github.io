import { useEffect, useRef, useState } from 'preact/hooks';
import { customPublicationClient, type CustomPublicationClient } from '../../kinetic/custom-publication-client.ts';
import { CustomPublicationForm } from './CustomPublicationForm.tsx';
import { CustomRevisionLibrary } from './CustomRevisionLibrary.tsx';
import { customPublicationCopy } from '../../kinetic/custom-publication-copy.ts';

type Props = { profileId: string; client?: CustomPublicationClient };
export function CustomPublicationEntry({ profileId, client }: Props) {
  const api = useRef(client ?? customPublicationClient()).current;
  const [status, setStatus] = useState<'loading' | 'disabled' | 'ready' | 'error'>('loading');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void api
      .available(profileId, controller.signal)
      .then((enabled) => {
        if (!controller.signal.aborted) setStatus(enabled ? 'ready' : 'disabled');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [api, profileId, retry]);
  const t = customPublicationCopy();
  if (status === 'error')
    return (
      <div lang={t.lang}>
        <output aria-live="polite">{t.unavailable}</output>
        <button
          type="button"
          onClick={() => {
            setStatus('loading');
            setRetry(retry + 1);
          }}
        >
          {t.retry}
        </button>
      </div>
    );
  if (status !== 'ready') return null;
  return (
    <>
      <CustomPublicationForm profileId={profileId} client={api} />
      <CustomRevisionLibrary key={profileId} profileId={profileId} />
    </>
  );
}
