import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { CampaignBrowserProps } from './campaign-browser-props.ts';

type Props = Pick<CampaignBrowserProps, 'connected' | 'onPlayCampaign'> & { close: () => void };

export function useCampaignLaunch(props: Props) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = useRef(true);
  const busy = useRef(false);
  useLayoutEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const current = () => active.current && !!document.querySelector('.campaign-dialog[open]');
  const play = async (id: number) => {
    if (!props.connected || busy.current) return;
    busy.current = true;
    setPending(true);
    setFailed(false);
    try {
      if ((await props.onPlayCampaign(id, current)) && current()) props.close();
    } catch {
      if (current()) setFailed(true);
    } finally {
      busy.current = false;
      if (current()) setPending(false);
    }
  };
  return { pending, failed, play };
}
