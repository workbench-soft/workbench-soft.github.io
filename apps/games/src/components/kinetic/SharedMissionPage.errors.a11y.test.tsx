// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import { customShareClient } from '../../kinetic/custom-share-client.ts';

const code = 'a'.repeat(32) + '.' + 'b'.repeat(64);

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
  localStorage.removeItem('wg-lang');
});

describe('Shared mission access errors', () => {
  it.each([
    ['en', 'The mission or its sharing is unavailable. The link may have expired.'],
    ['ru', 'Миссия или доступ к ней недоступны. Возможно, ссылка устарела.'],
  ])('shows a readable expired-link error in %s', async (lang, expected) => {
    localStorage.setItem('wg-lang', lang);
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 }));
    render(<SharedMissionPage client={customShareClient(request)} />, document.body);
    await vi.waitFor(() => expect(location.hash).toBe(''));
    expect(request).not.toHaveBeenCalled();
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(document.querySelector('output')?.textContent).toBe(expected));
    expect(request).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain('custom-error:');
    expect(document.querySelector('form')).not.toBeNull();
    expect(document.querySelector('output')?.getAttribute('aria-live')).toBe('polite');
    await expect(document.body).toBeAccessible();
  });
});
