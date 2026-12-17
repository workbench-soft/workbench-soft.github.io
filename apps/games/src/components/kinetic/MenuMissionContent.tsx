import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { loadMissionData } from '../../kinetic/mission-data.ts';
import { loadMissionText } from '../../kinetic/mission-text.ts';
import { startupCopy } from '../../kinetic/startup-copy.ts';
import { lazyContentCopy } from './lazy-content-copy.ts';

let missionContent: Promise<unknown> | undefined;
let loaded = false;

function load() {
  missionContent ??= Promise.all([loadMissionData(), loadMissionText()]).then(() => {
    loaded = true;
  });
  return missionContent;
}

export function useMenuMissions(requested: boolean) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>(() => (loaded ? 'ready' : 'loading'));
  useEffect(() => {
    if (!requested) return;
    let active = true;
    const failed = () => {
      clearTimeout(timeout);
      if (active) setState('failed');
    };
    const timeout = setTimeout(failed, 30_000);
    void load().then(() => {
      clearTimeout(timeout);
      if (active) setState('ready');
    }, failed);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [requested]);
  return state;
}

export function MenuMissionStatus({ failed }: { failed: boolean }) {
  if (!failed) return <output class="campaign-status">{lazyContentCopy().loading}</output>;
  const t = startupCopy();
  return (
    <>
      <p role="alert">{t.failed}</p>
      <button type="button" onClick={() => location.reload()}>
        {t.reload}
      </button>
    </>
  );
}

export function MenuMissionContent({ children }: { children: ComponentChildren }) {
  const state = useMenuMissions(true);
  return state === 'ready' ? <>{children}</> : <MenuMissionStatus failed={state === 'failed'} />;
}
