import { useState } from 'preact/hooks';
import { validTransferCode } from '../../kinetic/guest-profile-client.ts';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

type Props = { busy: boolean; onCreate?: () => void; onRedeem: (code: string) => void };
export function GuestProfileSignIn({ busy, onCreate, onRedeem }: Props) {
  const [code, setCode] = useState('');
  const t = guestProfilePanelCopy();
  return (
    <>
      <p>{onCreate ? t.createIntro : t.redeemIntro}</p>
      <KineticPrivacyLink />
      {onCreate && (
        <button type="button" disabled={busy} onClick={onCreate}>
          {t.create}
        </button>
      )}
      <label>
        {t.codeFrom}
        <input
          value={code}
          maxLength={110}
          autoComplete="off"
          spellcheck={false}
          disabled={busy}
          onInput={(event) => setCode(event.currentTarget.value)}
        />
      </label>
      <button
        type="button"
        disabled={busy || !validTransferCode(code)}
        onClick={() => {
          onRedeem(code);
          setCode('');
        }}
      >
        {t.connect}
      </button>
    </>
  );
}
