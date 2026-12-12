// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';
import { buttonNamed, shown } from './dom-test-support.ts';

const challenge = customAttemptFixture();
globalThis.indexedDB = new IDBFactory();
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
  // Each test starts with an empty database.
  globalThis.indexedDB = new IDBFactory();
});

describe('Automatic recovery save', () => {
  beforeEach(async () => {
    render(<CustomPlayerPanel challenge={challenge} onClose={() => undefined} />, document.body);
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!shown('Recovery saved on this device.')) throw new Error("Missing text 'Recovery saved on this device.'");
    });
  });

  it('automatically saves an accepted edit', () => {
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Automatic recovery restore', () => {
  beforeEach(async () => {
    render(<CustomPlayerPanel challenge={challenge} onClose={() => undefined} />, document.body);
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!shown('Recovery saved on this device.')) throw new Error("Missing text 'Recovery saved on this device.'");
    });
    render(null, document.body);
    render(<CustomPlayerEntry />, document.body);
    await vi.waitFor(() => {
      if (buttonNamed('Recover Catch')?.disabled !== false)
        throw new Error("Expected buttonNamed('Recover Catch')?.disabled to be false");
    });
    buttonNamed('Recover Catch')?.click();
    await vi.waitFor(() => {
      if (!shown('Parts used: 1 / 1')) throw new Error("Missing text 'Parts used: 1 / 1'");
    });
  });

  it('recovers without a manual save', () => {
    expect(document.body.textContent).not.toContain('Solved locally');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Automatic recovery retry after a storage failure', () => {
  beforeEach(async () => {
    vi.stubGlobal('indexedDB', undefined);
    render(<CustomPlayerPanel challenge={challenge} onClose={() => undefined} />, document.body);
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!shown('Recovery not saved.')) throw new Error("Missing text 'Recovery not saved.'");
    });
    if (!shown('Parts used: 1 / 1')) throw new Error("Missing text 'Parts used: 1 / 1'");
    vi.unstubAllGlobals();
    buttonNamed('Retry recovery save')?.click();
    await vi.waitFor(() => {
      if (!shown('Recovery saved on this device.')) throw new Error("Missing text 'Recovery saved on this device.'");
    });
  });

  it('keeps edits and allows retry after storage fails', () => {
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
