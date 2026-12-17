import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { lazyContentCopy } from './lazy-content-copy.ts';

/** Dialog content in a file of its own. The open dialog shows the wait and a failed load. */
export function lazyContent<P extends object>(download: () => Promise<ComponentType<P>>) {
  let loaded: ComponentType<P> | undefined;
  // Each call after a failure tries again.
  const load = async () => (loaded ??= await download());
  function Content(props: P & { onClose?: () => void }) {
    const t = lazyContentCopy();
    const [ready, setReady] = useState(loaded !== undefined);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
      let open = true;
      setFailed(false);
      load().then(
        () => open && setReady(true),
        () => open && setFailed(true),
      );
      return () => {
        open = false;
      };
    }, [attempt]);
    const Loaded = loaded;
    if (ready && Loaded) return <Loaded {...props} />;
    if (!failed) return <output class="campaign-status">{t.loading}</output>;
    return (
      <>
        <p role="alert">{t.failed}</p>
        <button type="button" onClick={() => setAttempt(attempt + 1)}>
          {t.retry}
        </button>
        {props.onClose && (
          <button type="button" onClick={props.onClose}>
            {t.close}
          </button>
        )}
      </>
    );
  }
  return { Content, load };
}
