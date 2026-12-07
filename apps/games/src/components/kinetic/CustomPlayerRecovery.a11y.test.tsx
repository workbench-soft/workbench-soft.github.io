// @vitest-environment jsdom
import { IDBFactory } from 'fake-indexeddb';
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';

function button(label: string) {
  return [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
}

function add() {
  document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory());
});
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Automatic recovery controls', () => {
  it('automatically saves an accepted edit and recovers without a manual save', async () => {
    render(<CustomPlayerPanel challenge={customAttemptFixture()} onClose={() => undefined} />, document.body);
    add();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Recovery saved on this device.'));
    await expect(document.body).toBeAccessible();
    render(null, document.body);
    render(<CustomPlayerEntry />, document.body);
    await vi.waitFor(() => expect(button('Recover Catch')?.disabled).toBe(false));
    button('Recover Catch')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 1 / 1'));
    expect(document.body.textContent).not.toContain('Solved locally');
    await expect(document.body).toBeAccessible();
  });

  it('keeps edits and allows retry after storage fails', async () => {
    vi.stubGlobal('indexedDB', undefined);
    render(<CustomPlayerPanel challenge={customAttemptFixture()} onClose={() => undefined} />, document.body);
    add();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Recovery not saved.'));
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    vi.stubGlobal('indexedDB', new IDBFactory());
    button('Retry recovery save')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Recovery saved on this device.'));
    await expect(document.body).toBeAccessible();
  });
});
