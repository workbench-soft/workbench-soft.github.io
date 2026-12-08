import { SharedRoomFailure } from './room-api';
import { readV3MembershipInfo, requireV3Membership } from './room-v3-membership-info';
import { initializeV3Membership } from './room-v3-initialize';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';

import type { V3Membership } from './room-v3-membership-types';

export async function resumeV3Membership(context: V3MembershipContext, id: string): Promise<V3Membership> {
  context.assertActive();
  await context.claim(id);
  const stored = await membershipStorage(() => context.storage.get(id));
  if (!stored) throw new SharedRoomFailure('access');
  const record = requireV3Membership(stored, context.api.origin);
  context.assertActive();
  if (record.initialization) {
    const info = readV3MembershipInfo(await context.api.reserve(record, record.name), record);
    if (info.member.role !== 'owner') throw new SharedRoomFailure('access');
    return initializeV3Membership(context, info);
  }
  if (record.invitation) {
    let response;
    try {
      response = await context.api.room(record, '/join', 'POST', { invite: record.invitation, token: record.token });
    } catch (error) {
      if (error instanceof SharedRoomFailure && error.code === 'access')
        throw new SharedRoomFailure('invitation', error.status);
      throw error;
    }
    const info = readV3MembershipInfo(response, record);
    if (info.member.role === 'owner') throw new SharedRoomFailure('access');
    if (!info.initialized) {
      await membershipStorage(() => context.storage.save(info));
      throw new SharedRoomFailure('operation');
    }
    const { invitation: _invitation, ...ready } = info;
    await membershipStorage(() => context.storage.complete(ready));
    context.assertActive();
    return ready;
  }
  const info = readV3MembershipInfo(await context.api.room(record, '/session'), record);
  if (!info.initialized) throw new SharedRoomFailure('operation');
  // The editor must verify and durably save the newer canonical projection
  // before membership storage moves to it. Keep the old record on failure.
  if (info.epoch === record.epoch) await membershipStorage(() => context.storage.save(info));
  context.assertActive();
  return info;
}
