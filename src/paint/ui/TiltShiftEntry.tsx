import { useEffect, useRef, useState } from 'react';
import { awaitEditorPort } from './paint-mount-lifecycle';
import type { TiltShiftPort, TiltShiftSession } from '../editor/tilt-shift-port';
import { paintLanguage } from './paint-language';
import { correctionCopy } from './color-correction-copy';
import { tiltShiftCopy } from './tilt-shift-copy';
import { TiltShiftDialog } from './TiltShiftDialog';

export function TiltShiftEntry() {
  const locale = navigator.language;
  const copy = correctionCopy(locale);
  const labels = tiltShiftCopy(locale);
  const [port, setPort] = useState<TiltShiftPort>();
  const [session, setSession] = useState<TiltShiftSession>();
  const [reason, setReason] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => awaitEditorPort(document, 'tilt-shift', (open) => setPort(() => open)), []);

  function open() {
    setReason('');
    try {
      const result = port?.();
      if (result?.session) setSession(result.session);
      if (result?.reason) {
        const key = result.reason;
        setReason(key === 'shared' || key === 'selection' ? labels[key] : copy[key]);
      }
    } catch {
      setReason(copy.previewError);
    }
  }

  return (
    <section lang={paintLanguage()} aria-label={labels.title} style={{ display: 'grid', gap: 8, paddingBlockEnd: 8 }}>
      <button id="tiltShift" ref={button} type="button" disabled={!port} onClick={open} style={{ minHeight: 44 }}>
        {labels.title}
      </button>
      {reason && <p role="status">{reason}</p>}
      {session && (
        <TiltShiftDialog
          session={session}
          locale={locale}
          close={() => setSession(undefined)}
          restoreFocus={() => button.current?.focus({ preventScroll: true })}
        />
      )}
    </section>
  );
}
