import { useEffect, useRef, useState } from 'preact/hooks';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { Part } from '../../shared/machine.ts';
import { downloadPlayerAttempt } from '../../kinetic/custom-player-file.ts';
import { withCustomAttempts } from '../../kinetic/custom-attempt-storage.ts';

type Props = { challenge: PlayerChallenge; placed: readonly Part[]; disabled: boolean };
export function CustomPlayerSave({ challenge, placed, disabled }: Props) {
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const pending = useRef<object | undefined>(undefined);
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
    setMessage('Saving checkpoint…');
    try {
      await withCustomAttempts((store) => store.save(challenge, placed));
      if (pending.current === request) setMessage('Checkpoint saved on this device. Later edits need a new save.');
    } catch (error) {
      if (pending.current === request)
        setMessage(
          error instanceof Error ? error.message : 'Storage unavailable. Your current construction is unchanged.',
        );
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
      downloadPlayerAttempt(challenge, placed);
      setMessage('Attempt file exported. Reopen it to continue and test again.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to export attempt.');
    }
  }
  return (
    <>
      <button type="button" disabled={disabled || saving} onClick={() => void save()}>
        Save attempt checkpoint
      </button>
      <button type="button" disabled={disabled || saving} onClick={exportFile}>
        Export attempt file
      </button>
      <output aria-live="polite">{message}</output>
    </>
  );
}
