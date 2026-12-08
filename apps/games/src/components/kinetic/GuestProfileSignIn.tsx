import { useState } from 'preact/hooks';
import { validTransferCode } from '../../kinetic/guest-profile-client.ts';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';

type Props = { busy: boolean; onCreate?: () => void; onRedeem: (code: string) => void };
export function GuestProfileSignIn({ busy, onCreate, onRedeem }: Props) {
  const [code, setCode] = useState('');
  return (
    <>
      <p>
        {onCreate
          ? 'Create a guest profile or enter a code from an authorized device. This is not an account login.'
          : 'Enter a one-time transfer code from an authorized device to access your existing profile.'}
      </p>
      <KineticPrivacyLink />
      {onCreate && (
        <button type="button" disabled={busy} onClick={onCreate}>
          Create guest profile
        </button>
      )}
      <label>
        Code from another device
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
        Connect this device
      </button>
    </>
  );
}
