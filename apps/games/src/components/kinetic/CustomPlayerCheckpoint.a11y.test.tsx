// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';

function button(label: string) {
  return [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
}

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory());
});
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Custom challenge saved attempts', () => {
  it('saves and restores added parts without needing the original challenge file', async () => {
    const challenge = customAttemptFixture();
    const initial = [part('player-0', 'beam', 480, 300)];
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    button('Save attempt checkpoint')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Checkpoint saved on this device.'));
    await expect(document.body).toBeAccessible();
    render(null, document.body);
    render(<CustomPlayerEntry />, document.body);
    await vi.waitFor(() => expect(button('Resume Catch')?.disabled).toBe(false));
    await expect(document.body).toBeAccessible();
    button('Resume Catch')?.click();
    await vi.waitFor(() => expect(document.querySelector('[aria-label="Remove Platform player-0"]')).not.toBeNull());
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    await expect(document.body).toBeAccessible();
  });

  it('keeps the current attempt usable when browser storage is unavailable', async () => {
    vi.stubGlobal('indexedDB', undefined);
    const challenge = customAttemptFixture();
    render(<CustomPlayerPanel challenge={challenge} onClose={() => undefined} />, document.body);
    button('Save attempt checkpoint')?.click();
    await vi.waitFor(() => expect(button('Save attempt checkpoint')?.disabled).toBe(false));
    expect(button('Test construction')?.disabled).toBe(false);
    await expect(document.body).toBeAccessible();
  });
});
