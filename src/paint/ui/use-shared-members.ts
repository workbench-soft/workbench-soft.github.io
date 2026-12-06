import { useCallback, useEffect, useState } from 'react';
import type { SharedInviteRole, SharedRoomControlsPort, SharedRoomMember } from '../collaboration/shared-room-types';
import { useSharedRoomAction } from './use-shared-room-action';

export function useSharedMembers(port: SharedRoomControlsPort) {
  const [members, setMembers] = useState<readonly SharedRoomMember[] | null>(null);
  const action = useSharedRoomAction();
  const refresh = useCallback(async () => {
    const result = await action.run(port.members);
    if (result) setMembers(result.value);
  }, [port, action.run]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  async function update(id: string, role: SharedInviteRole) {
    const result = await action.run(() => port.updateMember(id, role));
    if (result)
      setMembers((previous) => previous?.map((member) => (member.id === id ? { ...member, role } : member)) ?? null);
  }
  async function revoke(id: string) {
    const result = await action.run(() => port.revokeMember(id));
    if (result) setMembers((previous) => previous?.filter((member) => member.id !== id) ?? null);
  }
  return { ...action, members, refresh, update, revoke };
}
