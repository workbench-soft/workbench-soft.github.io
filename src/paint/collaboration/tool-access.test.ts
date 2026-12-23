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
    expect(sharedToolAccess('new-tool', 'editor', true).allowed).toBe(false);
  });

  it('enables only connected raster operations for editors and owners', () => {
    const supported = ['brush', 'pencil', 'eraser', 'rect', 'ellipse', 'line', 'arrow', 'fill'];
    for (const role of ['owner', 'editor'] as const) {
      for (const tool of supported) expect(sharedToolAccess(tool, role, true).allowed).toBe(true);
      for (const tool of [
        'smudge',
        'spotHealing',
        'healing',
        'smoothing',
        'dodge',
        'burn',
        'clone',
        'text',
        'transform',
        'inpaint',
        'upscale',
        'smart',
        'rectSelect',
      ])
        expect(sharedToolAccess(tool, role, true).allowed).toBe(false);
    }
    for (const tool of supported)
      expect(sharedToolAccess(tool, 'viewer', true)).toEqual({
        allowed: false,
        reason: 'View-only shared project.',
      });
  });
});
