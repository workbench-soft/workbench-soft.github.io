import { useEffect, useRef, useState } from 'react';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { ColorCorrectionPanel } from './ColorCorrectionPanel';
import { correctionCopy } from './color-correction-copy';
import type { ColorCorrectionEditorPort, ColorCorrectionPanelSession } from './color-correction-panel-types';

export function ColorCorrectionEntry() {
  const copy = correctionCopy(navigator.language);
  const [port, setPort] = useState<ColorCorrectionEditorPort>();
  const [Panel, setPanel] = useState<typeof ColorCorrectionPanel>();
  const [session, setSession] = useState<ColorCorrectionPanelSession>();
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);
  const pending = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const stop = awaitPaintPort<ColorCorrectionEditorPort>(document, 'color-correction', setPort);
    return () => {
      mounted.current = false;
      stop();
    };
  }, []);
  async function open() {
    if (!port || pending.current) return;
    pending.current = true;
    setReason('');
    setLoading(true);
    try {
      const View = Panel ?? (await import('./ColorCorrectionPanel')).ColorCorrectionPanel;
      if (!mounted.current) return;
      const result = port.open(navigator.language);
      if (!result.ok) {
        setReason(copy[result.reason]);
        return;
      }
      setPanel(() => View);
      setSession(result.session);
    } catch {
      if (mounted.current) setReason(copy.previewError);
    } finally {
      pending.current = false;
      if (mounted.current) setLoading(false);
    }
  }
  function close() {
    setSession(undefined);
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }
  return (
    <section aria-label={copy.title} style={{ display: 'grid', gap: 6, padding: '8px 0' }}>
      <button ref={button} id="colorCorrection" type="button" disabled={!port || loading} onClick={() => void open()}>
        {copy.title}
      </button>
      {loading && <p role="status">{copy.loading}</p>}
      {reason && <p role="status">{reason}</p>}
      {Panel && session && <Panel session={session} onClose={close} />}
    </section>
  );
}
