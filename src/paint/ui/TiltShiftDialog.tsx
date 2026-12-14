import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { TiltShiftSession } from '../editor/tilt-shift-port';
import { paintTiltShift, tiltShiftFields, type TiltShiftSettings } from '../engine/tilt-shift';
import { correctionCopy } from './color-correction-copy';
import { tiltShiftCopy } from './tilt-shift-copy';
import { CorrectionField } from './CorrectionField';
import { TiltShiftPreview } from './TiltShiftPreview';

const keys = Object.keys(tiltShiftFields) as (keyof TiltShiftSettings)[];
const defaults = Object.fromEntries(keys.map((key) => [key, tiltShiftFields[key].initial])) as TiltShiftSettings;

export function TiltShiftDialog({
  session,
  close,
  restoreFocus,
  locale,
}: {
  session: TiltShiftSession;
  close: () => void;
  restoreFocus: () => void;
  locale: string;
}) {
  const copy = correctionCopy(locale);
  const labels = tiltShiftCopy(locale);
  const [settings, setSettings] = useState(defaults);
  const [ready, setReady] = useState<TiltShiftSettings>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef(false);
  async function apply() {
    if (pending.current || !settings.amount || ready !== settings) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const canvas = document.createElement('canvas');
      paintTiltShift(canvas, session.source, session.source, settings, () => document.createElement('canvas'));
      await session.apply(canvas);
      close();
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog.Root open onOpenChange={(open) => !open && !pending.current && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <Dialog.Content
          className="paint-modal-content"
          data-paint-modal=""
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
          onEscapeKeyDown={(event) => {
            if (pending.current) event.preventDefault();
          }}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title>{labels.title}</Dialog.Title>
          <Dialog.Description className="guide">{labels.description}</Dialog.Description>
          <TiltShiftPreview session={session} settings={settings} copy={copy} setReady={setReady} />
          <fieldset disabled={busy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
            {keys.map((key) => (
              <CorrectionField
                key={key}
                label={labels[key]}
                value={settings[key]}
                min={tiltShiftFields[key].min}
                max={tiltShiftFields[key].max}
                step={1}
                copy={copy}
                onChange={(value) => setSettings((current) => ({ ...current, [key]: value }))}
              />
            ))}
          </fieldset>
          {busy && <p role="status">{copy.applying}</p>}
          {error && <p role="alert">{copy.error}</p>}
          <div className="dialog-actions">
            <Dialog.Close asChild>
              <button type="button" disabled={busy}>
                {copy.cancel}
              </button>
            </Dialog.Close>
            <button
              type="button"
              disabled={busy || !settings.amount || ready !== settings}
              onClick={() => void apply()}
            >
              {copy.apply}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
