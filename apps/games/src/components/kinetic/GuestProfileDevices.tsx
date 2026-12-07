import { useState } from 'preact/hooks';
import type { TransferCode } from '../../kinetic/guest-profile-client.ts';

type Props = {
  busy: boolean;
  transfer?: TransferCode;
  onTransfer: () => void;
  onRevoke: () => void;
  onSignOut: () => void;
};
export function GuestProfileDevices({ busy, transfer, onTransfer, onRevoke, onSignOut }: Props) {
  const [confirm, setConfirm] = useState<'revoke' | 'sign-out'>();
  return (
    <>
      <button type="button" disabled={busy} onClick={onTransfer}>
        Generate device transfer code
      </button>
      {transfer && (
        <section aria-label="One-time device transfer code">
          <p>Keep this code private. It grants access to this profile once and expires after ten minutes.</p>
          <label>
            Transfer code (select and copy)
            <input type="text" readOnly value={transfer.code} autoComplete="off" spellcheck={false} />
          </label>
        </section>
      )}
      <button type="button" disabled={busy} onClick={() => setConfirm('revoke')}>
        Revoke other devices
      </button>
      <button type="button" disabled={busy} onClick={() => setConfirm('sign-out')}>
        Sign out of guest profile
      </button>
      {confirm && (
        <section aria-label="Confirm profile access change">
          <p>
            {confirm === 'revoke'
              ? 'Other devices and unused transfer codes will lose access. This device keeps access.'
              : 'If this is your last authorized device, signing out can permanently lose access to this guest profile.'}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setConfirm(undefined);
              if (confirm === 'revoke') onRevoke();
              else onSignOut();
            }}
          >
            {confirm === 'revoke' ? 'Confirm revoke other devices' : 'Confirm sign out'}
          </button>
          <button type="button" disabled={busy} onClick={() => setConfirm(undefined)}>
            Cancel access change
          </button>
        </section>
      )}
    </>
  );
}
