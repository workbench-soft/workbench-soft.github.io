import { useEffect, useRef, useState } from 'react';
import { awaitEditorPort } from './paint-mount-lifecycle';
import type { ColorCorrectionPanel } from './ColorCorrectionPanel';
import { CorrectionTargetSelector } from './CorrectionTargetSelector';
import { paintLanguage } from './paint-language';
import { correctionCopy } from './color-correction-copy';
import type {
  CorrectionOpenOptions,
  CorrectionTarget,
  ColorCorrectionEditorPort,
  ColorCorrectionPanelSession,
} from './color-correction-panel-types';

export function ColorCorrectionEntry() {
  const copy = correctionCopy(navigator.language);
  const [port, setPort] = useState<ColorCorrectionEditorPort>();
  const [Panel, setPanel] = useState<typeof ColorCorrectionPanel>();
  const [session, setSession] = useState<ColorCorrectionPanelSession>();
  const [generation, setGeneration] = useState(0);
  const [target, setTarget] = useState<CorrectionTarget>('layer');
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);
  const pending = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const stop = awaitEditorPort(document, 'color-correction', setPort);
    return () => {
      mounted.current = false;
      stop();
    };
  }, []);
  async function open(options?: CorrectionOpenOptions) {
    if (!port || pending.current) return;
    pending.current = true;
    setReason('');
    setLoading(true);
    try {
      const View = Panel ?? (await import('./ColorCorrectionPanel')).ColorCorrectionPanel;
      if (!mounted.current) return;
      const result = await port.open(navigator.language, target === 'composition' ? { ...options, target } : options);
      if (!mounted.current) return;
      if (!result.ok) {
        setReason(copy[result.reason]);
        return;
      }
      session?.cancel();
      setPanel(() => View);
      setGeneration((value) => value + 1);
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
    <section lang={paintLanguage()} aria-label={copy.title} style={{ display: 'grid', gap: 8, padding: '8px 0' }}>
      <CorrectionTargetSelector
        locale={navigator.language}
        target={target}
        disabled={!port || loading}
        onChange={setTarget}
      />
      <button
        ref={button}
        id="colorCorrection"
        style={{ minHeight: 44 }}
        type="button"
        disabled={!port || loading}
        onClick={() => void open()}
      >
        {copy.title}
      </button>
      {loading && <p role="status">{copy.loading}</p>}
      {reason && <p role="status">{reason}</p>}
      {Panel && session && (
        <Panel
          key={generation}
          session={session}
          onClose={close}
          onOpenRecord={(options) => void open(options)}
          switching={loading}
          switchError={reason}
        />
      )}
    </section>
  );
}
