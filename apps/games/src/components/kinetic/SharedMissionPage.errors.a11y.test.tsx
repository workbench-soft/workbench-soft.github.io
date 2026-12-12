// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import { customShareClient } from '../../kinetic/custom-share-client.ts';

const code = 'a'.repeat(32) + '.' + 'b'.repeat(64);
const request = vi.fn<typeof fetch>();
const client = customShareClient(request);
const english = 'The mission or its sharing is unavailable. The link may have expired.';
let callsBeforeOpen = -1;
const russian = 'Миссия или доступ к ней недоступны. Возможно, ссылка устарела.';

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
  localStorage.removeItem('wg-lang');
});

describe('Expired shared link error in en', () => {
  beforeEach(async () => {
    request.mockReset().mockResolvedValue(new Response(null, { status: 404 }));
    localStorage.setItem('wg-lang', 'en');
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    callsBeforeOpen = request.mock.calls.length;
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== english) throw new Error('No error shown yet');
    });
  });

  it('shows a readable expired-link error in en', () => {
    expect(callsBeforeOpen).toBe(0);
    expect(request).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain('custom-error:');
    expect(document.querySelector('form')).not.toBeNull();
    expect(document.querySelector('output')?.getAttribute('aria-live')).toBe('polite');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Expired shared link error in ru', () => {
  beforeEach(async () => {
    request.mockReset().mockResolvedValue(new Response(null, { status: 404 }));
    localStorage.setItem('wg-lang', 'ru');
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    callsBeforeOpen = request.mock.calls.length;
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== russian) throw new Error('No error shown yet');
    });
  });

  it('shows a readable expired-link error in ru', () => {
    expect(callsBeforeOpen).toBe(0);
    expect(request).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain('custom-error:');
    expect(document.querySelector('form')).not.toBeNull();
    expect(document.querySelector('output')?.getAttribute('aria-live')).toBe('polite');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
