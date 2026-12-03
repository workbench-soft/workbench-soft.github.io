import { describe, expect, it } from 'vitest';
import { toolGroups } from '../ui/tool-palette-items';
import { sharedToolAccess } from './tool-access';

describe('Shared Paint tool access', () => {
  it('permits only nonmutating tools until shared Canvas commits are connected', () => {
    for (const role of ['owner', 'editor', 'viewer'] as const) {
      for (const group of toolGroups) {
        for (const { id } of group.items) {
          const access = sharedToolAccess(id, role);
          expect(access.allowed, role + ': ' + id).toBe(['hand', 'eyedropper'].includes(id));
          if (!access.allowed) expect(access.reason).toBeTruthy();
        }
      }
    }
  });

  it('denies unknown tools instead of allowing unsupported mutations', () => {
    expect(sharedToolAccess('new-tool', 'editor').allowed).toBe(false);
  });
});
