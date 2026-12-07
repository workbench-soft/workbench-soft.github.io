import { validToken } from './machine-member-capability.ts';
import { PROFILE_PATH, validProfileId } from './machine-profile-credential.ts';

export const CUSTOM_SHARE_PATH = PROFILE_PATH + '/custom-shared-read';
export const CUSTOM_SHARE_INTERNAL_PATH = '/custom-shared-read';

export function parseCustomShareCode(value: unknown) {
  if (typeof value !== 'string' || value.length !== 97) return;
  const [profileId, token] = value.split('.');
  if (validProfileId(profileId) && validToken(token)) return { profileId, token };
}
