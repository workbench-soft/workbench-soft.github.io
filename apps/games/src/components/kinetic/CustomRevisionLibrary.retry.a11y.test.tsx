// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomRevisionLibrary } from './CustomRevisionLibrary.tsx';
import type { CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const profileId = 'a'.repeat(32);
let loads = 0;
const client: CustomRevisionClient = {
  list: async () => {
    loads += 1;
    if (loads === 1) throw Error('Unavailable');
    return [];
  },
  read: vi.fn<CustomRevisionClient['read']>(),
};
afterEach(() => render(null, document.body));

describe('Verified private mission library retry', () => {
  beforeEach(async () => {
    loads = 0;
    render(<CustomRevisionLibrary profileId={profileId} client={client} />, document.body);
    document.querySelector('summary')?.click();
    buttonNamed('Load saved revisions')?.click();
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== 'Unavailable')
        throw new Error("Expected document.querySelector('output')?.textContent to be 'Unavailable'");
    });
    buttonNamed('Load saved revisions')?.click();
    await vi.waitFor(() => {
      if (!shown('No verified private missions', '//output'))
        throw new Error("Missing text 'No verified private missions'");
    });
  });

  it('reports errors and supports retry to an empty state', () => {
    expect(loads).toBe(2);
    expect(document.querySelector('output')?.textContent).toContain('No verified private missions');
    expect(document.querySelector('select')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
