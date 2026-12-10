import { useState } from 'preact/hooks';
import { recoverOwnership, type OwnerRecovery } from '../../kinetic/private-room-access-api.ts';
import { ownerRecoveryCopy } from '../../kinetic/owner-recovery-copy.ts';
import { privateRoom } from '../../kinetic/room-address.ts';

type Props = {
  room: string;
  locale?: string;
  recover?: (room: string) => Promise<OwnerRecovery>;
  onRecovered?: () => void;
};

// Explicit, confirmed owner recovery for a private workshop linked to this guest profile.
export function GuestProfileOwnerRecovery({ room, locale, recover = recoverOwnership, onRecovered }: Props) {
  const copy = ownerRecoveryCopy(locale);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  if (!privateRoom(room)) return null;

  async function run() {
    setBusy(true);
    setStatus(copy.working);
    try {
      const result = await recover(room);
      setConfirming(false);
      const messages = { recovered: copy.recovered, member: copy.member, 'not-linked': copy.notLinked };
      setStatus(result === 'unavailable' ? copy.unavailable : messages[result]);
      if (result === 'recovered') (onRecovered ?? (() => location.reload()))();
    } catch {
      setStatus(copy.unavailable);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={copy.action} lang={copy.lang}>
      {!confirming && (
        <button type="button" disabled={busy} onClick={() => setConfirming(true)}>
          {copy.action}
        </button>
      )}
      {confirming && (
        <fieldset aria-label={copy.confirm}>
          <p>{copy.explain}</p>
          <button type="button" disabled={busy} onClick={() => void run()}>
            {copy.confirm}
          </button>
          <button type="button" disabled={busy} onClick={() => setConfirming(false)}>
            {copy.cancel}
          </button>
        </fieldset>
      )}
      <output aria-live="polite">{status}</output>
    </section>
  );
}
