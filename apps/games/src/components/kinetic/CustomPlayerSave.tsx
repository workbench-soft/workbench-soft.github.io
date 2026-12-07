import { useEffect, useRef, useState } from 'preact/hooks';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { Part } from '../../shared/machine.ts';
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
        setMessage(error instanceof Error ? error.message : 'Storage unavailable. Your current construction is unchanged.');
    } finally {
      if (pending.current === request) {
        pending.current = undefined;
        setSaving(false);
      }
    }
  }
  return (
    <>
      <button type="button" disabled={disabled || saving} onClick={() => void save()}>
        Save attempt checkpoint
      </button>
      <output aria-live="polite">{message}</output>
    </>
  );
}
