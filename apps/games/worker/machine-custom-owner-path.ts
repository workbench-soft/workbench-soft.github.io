import { PROFILE_PATH } from './machine-profile-credential.ts';

export type CustomOwnerAction =
  | 'custom-submit'
  | 'custom-read'
  | 'custom-availability'
  | 'custom-list'
  | 'custom-share'
  | 'custom-revoke-share';
export function isCustomOwnerAction(action: string): action is CustomOwnerAction {
  return (
    action === 'custom-submit' ||
    action === 'custom-read' ||
    action === 'custom-availability' ||
    action === 'custom-list' ||
    action === 'custom-share' ||
    action === 'custom-revoke-share'
  );
}

export function customOwnerAction(path: string): CustomOwnerAction | undefined {
  const action = path.slice(PROFILE_PATH.length + 1);
  if (path.startsWith(PROFILE_PATH + '/') && isCustomOwnerAction(action)) return action;
}

export function customOwnerEnabled(env: { PROFILE_API_ENABLED?: string; CUSTOM_PUBLICATION_ENABLED?: string }) {
  return env.PROFILE_API_ENABLED === '1' && env.CUSTOM_PUBLICATION_ENABLED === '1';
}

export const CUSTOM_OWNER_HEADERS = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
export function ownerError(status: number, message: string) {
  return Response.json({ error: message }, { status, headers: CUSTOM_OWNER_HEADERS });
}
