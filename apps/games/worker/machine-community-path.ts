import { PROFILE_PATH } from './machine-profile-credential.ts';
import { customOwnerEnabled } from './machine-custom-owner-path.ts';

export const COMMUNITY_ORIGIN = 'https://kinetic-community.internal';
export const COMMUNITY_OBJECT_NAME = 'kinetic-community-v1';
export const COMMUNITY_PATH = PROFILE_PATH + '/community-';

export type CommunityEnv = {
  PROFILE_API_ENABLED?: string;
  CUSTOM_PUBLICATION_ENABLED?: string;
  COMMUNITY_API_ENABLED?: string;
  COMMUNITY_MODERATOR_PROFILE_ID?: string;
};
const actions = [
  'list',
  'read',
  'owner-list',
  'submit',
  'withdraw',
  'report',
  'review',
  'review-read',
  'decide',
] as const;
export type CommunityAction = (typeof actions)[number];

export function communityAction(path: string): CommunityAction | undefined {
  const action = path.slice(COMMUNITY_PATH.length);
  if (path.startsWith(COMMUNITY_PATH) && actions.some((value) => value === action)) return action as CommunityAction;
}

export function communityEnabled(env: CommunityEnv) {
  return customOwnerEnabled(env) && env.COMMUNITY_API_ENABLED === '1';
}
