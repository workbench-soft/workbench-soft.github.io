import { useState } from 'preact/hooks';
import type { TransferCode } from '../../kinetic/guest-profile-client.ts';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

type Props = {
  busy: boolean;
  transfer?: TransferCode;
  onTransfer: () => void;
  onRevoke: () => void;
  onSignOut: () => void;
};
export function GuestProfileDevices({ busy, transfer, onTransfer, onRevoke, onSignOut }: Props) {
  const [confirm, setConfirm] = useState<'revoke' | 'sign-out'>();
  const t = guestProfilePanelCopy();
  return (
    <>
      <button type="button" disabled={busy} onClick={onTransfer}>
        {t.generate}
      </button>
      {transfer && (
        <section aria-label={t.codeSection}>
          <p>{t.keepPrivate}</p>
          <label>
            {t.codeLabel}
            <input type="text" readOnly value={transfer.code} autoComplete="off" spellcheck={false} />
          </label>
        </section>
      )}
      <button type="button" disabled={busy} onClick={() => setConfirm('revoke')}>
        {t.revoke}
      </button>
      <button type="button" disabled={busy} onClick={() => setConfirm('sign-out')}>
        {t.signOut}
      </button>
      {confirm && (
        <section aria-label={t.confirmSection}>
          <p>{confirm === 'revoke' ? t.revokeWarning : t.signOutWarning}</p>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setConfirm(undefined);
              if (confirm === 'revoke') onRevoke();
              else onSignOut();
            }}
          >
            {confirm === 'revoke' ? t.confirmRevoke : t.confirmSignOut}
          </button>
          <button type="button" disabled={busy} onClick={() => setConfirm(undefined)}>
            {t.cancelAccess}
          </button>
        </section>
      )}
    </>
  );
}
