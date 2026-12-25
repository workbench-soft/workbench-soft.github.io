import { useEffect, useRef, useState } from 'react';
import { awaitEditorPort } from './paint-mount-lifecycle';
import type { EditorLiquifySession } from '../editor/liquify-local-session';
import type { LiquifySessionPort } from '../editor/liquify-port';
import { paintLanguage } from './paint-language';
import { correctionCopy } from './color-correction-copy';
import { offerLiquify } from './liquify-opener';
import { liquifyCopy } from './liquify-copy';
import type { LiquifyPanel } from './LiquifyPanel';

type Opened = { session: EditorLiquifySession; Panel: typeof LiquifyPanel };

export function LiquifyEntry() {
  const locale = navigator.language;
  const copy = correctionCopy(locale);
  const labels = liquifyCopy(locale);
  const [port, setPort] = useState<LiquifySessionPort>();
  const [opened, setOpened] = useState<Opened>();
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const stop = awaitEditorPort(document, 'liquify-session', (open) => setPort(() => open));
    return () => {
      mounted.current = false;
      stop();
    };
  }, []);

  async function open(from: HTMLElement) {
    if (!port || loading) return;
    trigger.current = from;
    setReason('');
    setLoading(true);
    try {
      const { LiquifyPanel } = await import('./LiquifyPanel');
      const result = await port();
      if (!mounted.current) return void result.session?.cancel();
      if (result.session) setOpened({ session: result.session, Panel: LiquifyPanel });
      else if (result.reason === 'sharedUnsupported') setReason(labels.shared);
      else if (result.reason === 'selectionUnsupported') setReason(labels.selection);
      else setReason(copy[result.reason]);
    } catch {
      if (mounted.current) setReason(labels.failed);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }

  useEffect(() => offerLiquify((from) => void open(from)));
  // The palette can sit far from this message on a phone.
  useEffect(() => {
    if (reason && trigger.current !== button.current)
      button.current?.parentElement?.scrollIntoView({ block: 'nearest' });
  }, [reason]);

  return (
    <section lang={paintLanguage()} aria-label={labels.title} className="liquify-entry">
      <button
        id="liquify"
        ref={button}
        type="button"
        disabled={!port || loading}
        onClick={(event) => void open(event.currentTarget)}
      >
        {labels.title}
      </button>
      {(loading || reason) && <p role="status">{loading ? labels.loading : reason}</p>}
      {opened && (
        <opened.Panel
          session={opened.session}
          locale={locale}
          close={() => setOpened(undefined)}
          restoreFocus={() => trigger.current?.focus({ preventScroll: true })}
        />
      )}
    </section>
  );
}
