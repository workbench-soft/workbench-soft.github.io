import { useEffect, useRef, useState } from 'react';
import type { TiltShiftSession } from '../editor/tilt-shift-port';
import type { TiltShiftSettings } from '../engine/tilt-shift';
import type { CorrectionCopy } from './color-correction-copy';

export function TiltShiftPreview({
  session,
  settings,
  copy,
  setReady,
}: {
  session: TiltShiftSession;
  settings: TiltShiftSettings;
  copy: CorrectionCopy;
  setReady: (settings: TiltShiftSettings | undefined) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [frame, setFrame] = useState<{ settings: TiltShiftSettings; failed: boolean }>();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (!canvas.current) return;
      try {
        session.preview(canvas.current, settings);
        setFrame({ settings, failed: false });
        setReady(settings);
      } catch {
        setFrame({ settings, failed: true });
        setReady(undefined);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [session, settings, setReady]);
  const updating = frame?.settings !== settings;
  return (
    <>
      <canvas
        ref={canvas}
        role="img"
        aria-label={copy.preview}
        aria-busy={updating}
        style={{ display: 'block', width: '100%', maxHeight: '35vh', objectFit: 'contain' }}
      />
      {updating && <p role="status">{copy.previewWorking}</p>}
      {!updating && frame.failed && <p role="alert">{copy.previewError}</p>}
    </>
  );
}
