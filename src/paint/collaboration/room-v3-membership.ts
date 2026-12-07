import { SharedRoomFailure } from './room-api';
import { randomHex, sha256 } from './room-bytes';
import { sharedProjectName, sharedRoomIdentity } from './shared-room-input';
import { parseRoomInvitation } from './room-invitation';
import { captureRoomSourceV3 } from './room-v3-initial-document';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import { resumeV3Membership } from './room-v3-membership-resume';
import type { V3Membership, V3ShareSource } from './room-v3-membership-types';
import type { PresenceIdentity } from './presence-types';
import { documentV2Limits } from './document-v2-types';

function newMembership(
  context: V3MembershipContext,
  name: string,
  identity: PresenceIdentity,
  room = randomHex(16),
): V3Membership {
  const title = sharedProjectName(name),
    user = sharedRoomIdentity(identity);
  if (!title || !user) throw new SharedRoomFailure('operation');
  return {
    id: crypto.randomUUID(),
    origin: context.api.origin,
    room,
    token: randomHex(32),
    name: title,
    identity: user,
    member: null,
    epoch: 1,
    revision: 0,
    initialized: false,
    updatedAt: Date.now(),
  };
}

export async function createV3Membership(
  context: V3MembershipContext,
  input: {
    name: string;
    identity: PresenceIdentity;
    source: V3ShareSource;
    consent: true;
  },
) {
  if (input.consent !== true) throw new SharedRoomFailure('operation');
  context.assertActive();
  const record = newMembership(context, input.name, input.identity);
  const author = crypto.randomUUID();
  const captured = await captureRoomSourceV3(input.source, record.id, author);
  const assets = [...captured.assets.values()];
  if (assets.reduce((sum, asset) => sum + asset.bytes.length, 0) > documentV2Limits.stagedAssetBytes)
    throw new SharedRoomFailure('limit');
  record.initialization = { id: crypto.randomUUID(), document: captured.document, author };
  context.assertActive();
  await context.claim(record.id);
  await membershipStorage(() => context.storage.create(record, assets));
  return resumeV3Membership(context, record.id);
}

export async function joinV3Membership(
  context: V3MembershipContext,
  input: {
    invitation: string;
    identity: PresenceIdentity;
    consent: true;
  },
) {
  if (input.consent !== true || !sharedRoomIdentity(input.identity)) throw new SharedRoomFailure('operation');
  const parsed = parseRoomInvitation(input.invitation);
  if (parsed.documentVersion !== 3) throw new SharedRoomFailure('invitation');
  const key = await sha256(new TextEncoder().encode(JSON.stringify([context.api.origin, parsed.room, parsed.invite])));
  context.assertActive();
  // Prevent two tabs from consuming a one-use invitation with different member tokens.
  await context.claim('v3-invite:' + key);
  const records = await membershipStorage(() => context.storage.list());
  let record = records.find(
    (value) => value.origin === context.api.origin && value.room === parsed.room && value.invitationKey === key,
  );
  if (!record) {
    record = {
      ...newMembership(context, 'Shared project', input.identity, parsed.room),
      invitation: parsed.invite,
      invitationKey: key,
    };
    await context.claim(record.id);
    await membershipStorage(() => context.storage.create(record!, []));
  }
  return resumeV3Membership(context, record.id);
}
