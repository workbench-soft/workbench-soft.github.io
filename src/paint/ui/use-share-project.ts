import { useCallback, useEffect, useState } from 'react';
import { initialSharedIdentity, shareCreationInput } from '../collaboration/shared-room-input';
import type { SharePreview, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { useSharedRoomAction } from './use-shared-room-action';

export function useShareProject(port: SharedRoomControlsPort, done: () => void) {
  const [preview, setPreview] = useState<SharePreview | null>(null);
  const [name, setName] = useState('');
  const [identity, setIdentity] = useState(initialSharedIdentity);
  const [consent, setConsent] = useState(false);
  const action = useSharedRoomAction();
  const refresh = useCallback(async () => {
    setConsent(false);
    setPreview(null);
    const result = await action.run(port.preview);
    if (result) {
      setPreview(result.value);
      setName(result.value.name);
    }
  }, [port, action.run]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const input = shareCreationInput(preview, name, identity, consent);
  async function submit() {
    if (!input) return;
    const result = await action.run(() => port.create(input));
    if (result) done();
    else setConsent(false);
  }
  return {
    ...action,
    preview,
    name,
    setName,
    identity,
    setIdentity,
    consent,
    setConsent,
    refresh,
    submit,
    canCreate: input !== null,
  };
}
