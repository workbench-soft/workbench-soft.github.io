import { useCallback, useEffect, useState } from 'react';
import type {
  SharedInviteRole,
  SharedRoomControlsPort,
  SharedRoomInvitation,
  SharedRoomInvite,
} from '../collaboration/shared-room-types';
import { useSharedRoomAction } from './use-shared-room-action';

export function useSharedInvites(port: SharedRoomControlsPort) {
  const [invites, setInvites] = useState<readonly SharedRoomInvite[] | null>(null);
  const [created, setCreated] = useState<SharedRoomInvitation | null>(null);
  const [expiry, setExpiry] = useState(86400);
  const action = useSharedRoomAction();
  const refresh = useCallback(async () => {
    const result = await action.run(port.invites);
    if (result) setInvites(result.value);
  }, [port, action.run]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  async function create(role: SharedInviteRole) {
    const result = await action.run(() => port.invite(role, expiry));
    if (!result) return;
    setCreated(result.value);
    const { id, role: grantedRole, expiresAt } = result.value;
    setInvites((previous) => [...(previous ?? []), { id, role: grantedRole, expiresAt }]);
  }
  async function revoke(id: string) {
    const result = await action.run(() => port.revokeInvite(id));
    if (!result) return;
    setInvites((previous) => previous?.filter((invite) => invite.id !== id) ?? null);
    setCreated((previous) => (previous?.id === id ? null : previous));
  }
  return { ...action, invites, created, expiry, setExpiry, create, revoke, refresh };
}
