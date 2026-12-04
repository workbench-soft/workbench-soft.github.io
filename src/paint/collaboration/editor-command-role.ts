import type { SharedRole } from './editor-port';

// A revoked session throws from its authority getter. Rendering controls and
// direct command guards still need a fail-closed capability result, not an error.
export function commandRole(read: () => SharedRole): SharedRole {
  try {
    const role = read();
    return role === 'owner' || role === 'editor' ? role : 'viewer';
  } catch {
    return 'viewer';
  }
}
