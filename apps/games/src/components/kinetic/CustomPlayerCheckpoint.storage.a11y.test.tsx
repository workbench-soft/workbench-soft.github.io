// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { buttonNamed } from './dom-test-support.ts';

const challenge = customAttemptFixture();
globalThis.indexedDB = new IDBFactory();
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
  // Each test starts with an empty database.
  globalThis.indexedDB = new IDBFactory();
});

describe('Custom challenge without browser storage', () => {
  beforeEach(async () => {
    vi.stubGlobal('indexedDB', undefined);
    render(<CustomPlayerPanel challenge={challenge} onClose={() => undefined} />, document.body);
    buttonNamed('Save attempt checkpoint')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Save attempt checkpoint')?.disabled !== false)
        throw new Error("Expected buttonNamed('Save attempt checkpoint')?.disabled to be false");
    });
  });

  it('keeps the current attempt usable when browser storage is unavailable', () => {
    expect(buttonNamed('Test construction')?.disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
