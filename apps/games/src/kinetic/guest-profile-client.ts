import { decodeVerifiedCredits, type VerifiedCredits } from '../shared/machine-verified-credit-ledger.ts';
import { guestProfilePost } from './guest-profile-transport.ts';
import { roomEndpoint } from './room-address.ts';
import { assertWorkshopLinkResponse } from './guest-profile-link-errors.ts';
import { guestProfileCopy } from './guest-profile-copy.ts';
import { fill } from './i18n/define.ts';

const ROOT = '/games/profile/kinetic/';
const ID = /^[a-f0-9]{32}$/;
const CODE = /^[a-f0-9]{32}\.[a-f0-9]{64}$/;
const validId = (value: unknown): value is string => typeof value === 'string' && ID.test(value);
export const validTransferCode = (value: string) => CODE.test(value.trim());
export type GuestProfile = { profileId: string; credits: VerifiedCredits; deletionEnabled?: true };
export type GuestProfileStatus =
  | { kind: 'disabled' | 'signed-out' | 'expired' }
  | { kind: 'active'; profile: GuestProfile };
export type TransferCode = { code: string; expiresAt: number };

export function guestProfileClient(request = fetch) {
  const post = guestProfilePost(request);
  const action = async (name: string, body?: object) => {
    const response = await post(ROOT + name, body);
    if (!response.ok) throw Error(fill(guestProfileCopy().requestFailed, { status: response.status }));
    return response;
  };
  return {
    read: async (): Promise<GuestProfileStatus> => {
      const response = await post(ROOT + 'read');
      if (response.status === 404) return { kind: 'disabled' };
      if (response.status === 403) return { kind: 'expired' };
      if (!response.ok) throw Error(guestProfileCopy().progressUnavailable);
      const data = await response.json();
      if (data?.disabled === true) return { kind: 'disabled' };
      if (data?.profileId === null) return { kind: 'signed-out' };
      if (!validId(data?.profileId)) throw Error(guestProfileCopy().invalidProfile);
      return {
        kind: 'active',
        profile: {
          profileId: data.profileId,
          credits: decodeVerifiedCredits(data.credits),
          ...(data.deletionEnabled === true ? { deletionEnabled: true as const } : {}),
        },
      };
    },
    create: async () => {
      await action('create');
    },
    redeem: async (code: string) => {
      if (!validTransferCode(code)) throw Error(guestProfileCopy().enterCode);
      await action('redeem', { code: code.trim() });
    },
    signOut: async (expectedProfileId?: string) => {
      await action('sign-out', { expectedProfileId });
    },
    erase: async (expectedProfileId: string) => {
      if (!validId(expectedProfileId)) throw Error(guestProfileCopy().invalidIdentity);
      const response = await action('delete', { expectedProfileId, confirm: true });
      if (response.status !== 202 || (await response.json())?.status !== 'deletion-requested')
        throw Error(guestProfileCopy().invalidDeletion);
    },
    revokeOthers: async (expectedProfileId: string) => {
      await action('revoke-others', { expectedProfileId });
    },
    transfer: async (expectedProfileId: string): Promise<TransferCode> => {
      const data = await (await action('transfer', { expectedProfileId })).json();
      if (
        typeof data?.code !== 'string' ||
        !CODE.test(data.code) ||
        !data.code.startsWith(expectedProfileId + '.') ||
        !Number.isSafeInteger(data.expiresAt) ||
        data.expiresAt <= Date.now()
      )
        throw Error(guestProfileCopy().invalidTransfer);
      return { code: data.code, expiresAt: data.expiresAt };
    },
    unlink: async (room: string, expectedProfileId: string) => {
      if (!validId(expectedProfileId)) throw Error(guestProfileCopy().invalidIdentity);
      const response = await post(roomEndpoint(room) + '/profile-unlink', { expectedProfileId });
      if (response.status === 409) throw Error(guestProfileCopy().linkChanged);
      if (!response.ok) throw Error(fill(guestProfileCopy().unlinkUnavailable, { status: response.status }));
      const data = await response.json();
      if (data?.profileId !== expectedProfileId || data.status !== 'unlinked')
        throw Error(guestProfileCopy().invalidUnlink);
    },
    link: async (room: string, expectedProfileId: string) => {
      const response = await post(roomEndpoint(room) + '/profile-link', { expectedProfileId });
      assertWorkshopLinkResponse(response);
      const data = await response.json();
      if (data?.profileId !== expectedProfileId || data.status !== 'linked' || typeof data.pending !== 'boolean')
        throw Error(guestProfileCopy().invalidLink);
      return { profileId: expectedProfileId, pending: data.pending as boolean };
    },
  };
}
export type GuestProfileClient = ReturnType<typeof guestProfileClient>;
