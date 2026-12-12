// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';
import { buttonNamed, shown } from './dom-test-support.ts';

const challenge = customAttemptFixture();
const initial = [part('player-0', 'beam', 480, 300)];
globalThis.indexedDB = new IDBFactory();
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
  // Each test starts with an empty database.
  globalThis.indexedDB = new IDBFactory();
});

describe('Saved custom challenge checkpoint', () => {
  beforeEach(async () => {
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    buttonNamed('Save attempt checkpoint')?.click();
    await vi.waitFor(() => {
      if (!shown('Checkpoint saved on this device.'))
        throw new Error("Missing text 'Checkpoint saved on this device.'");
    });
  });

  it('confirms the checkpoint on this device', () => {
    expect(document.body.textContent).toContain('Checkpoint saved on this device.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Saved custom challenge attempt listed for resume', () => {
  beforeEach(async () => {
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    buttonNamed('Save attempt checkpoint')?.click();
    await vi.waitFor(() => {
      if (!shown('Checkpoint saved on this device.'))
        throw new Error("Missing text 'Checkpoint saved on this device.'");
    });
    render(null, document.body);
    render(<CustomPlayerEntry />, document.body);
    await vi.waitFor(() => {
      if (buttonNamed('Resume Catch')?.disabled !== false)
        throw new Error("Expected buttonNamed('Resume Catch')?.disabled to be false");
    });
  });

  it('offers the saved attempt without the original challenge file', () => {
    expect(buttonNamed('Resume Catch')?.disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Resumed custom challenge attempt', () => {
  beforeEach(async () => {
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    buttonNamed('Save attempt checkpoint')?.click();
    await vi.waitFor(() => {
      if (!shown('Checkpoint saved on this device.'))
        throw new Error("Missing text 'Checkpoint saved on this device.'");
    });
    render(null, document.body);
    render(<CustomPlayerEntry />, document.body);
    await vi.waitFor(() => {
      if (buttonNamed('Resume Catch')?.disabled !== false)
        throw new Error("Expected buttonNamed('Resume Catch')?.disabled to be false");
    });
    buttonNamed('Resume Catch')?.click();
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Remove Platform player-0"]'))
        throw new Error('Missing document.querySelector(\'[aria-label="Remove Platform player-0"]\')');
    });
  });

  it('restores added parts without needing the original challenge file', () => {
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
