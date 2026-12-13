import { useEffect, useRef, useState } from 'preact/hooks';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import { downloadPlayerAttempt } from '../../kinetic/custom-player-file.ts';
import { withCustomAttempts } from '../../kinetic/custom-attempt-storage.ts';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';
import { customPlayerCopy } from './custom-player-copy.ts';

const NO_WIRES: readonly ReferenceWire[] = [];

type Props = {
  challenge: PlayerChallenge;
  placed: readonly Part[];
  wires?: readonly ReferenceWire[];
  disabled: boolean;
};
export function CustomPlayerSave({ challenge, placed, wires = NO_WIRES, disabled }: Props) {
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const pending = useRef<object | undefined>(undefined);
  const t = customPlayerCopy();
  useEffect(
    () => () => {
      pending.current = undefined;
    },
    [],
  );
  async function save() {
    if (pending.current || disabled) return;
    const request = {};
    pending.current = request;
    setSaving(true);
    setMessage(t.saving);
    try {
      await withCustomAttempts((store) => store.save(challenge, placed, wires));
      if (pending.current === request) setMessage(t.saved);
    } catch (error) {
      if (pending.current === request) setMessage(customErrorText(error));
    } finally {
      if (pending.current === request) {
        pending.current = undefined;
        setSaving(false);
      }
    }
  }
  function exportFile() {
    if (disabled || saving) return;
    try {
      downloadPlayerAttempt(challenge, placed, wires);
      setMessage(t.exported);
    } catch (error) {
      setMessage(customErrorText(error));
    }
  }
  return (
    <>
      <button type="button" disabled={disabled || saving} onClick={() => void save()}>
        {t.save}
      </button>
      <button type="button" disabled={disabled || saving} onClick={exportFile}>
        {t.export}
      </button>
      <output aria-live="polite">{message}</output>
    </>
  );
}
