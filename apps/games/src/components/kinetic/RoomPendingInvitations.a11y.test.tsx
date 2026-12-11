// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomPendingInvitations } from './RoomPendingInvitations.tsx';
import { KINETIC_LANGS as KINETIC_LANGUAGES } from '../../kinetic/i18n/lang.ts';
import { invitationListCopy } from '../../kinetic/invitation-list-copy.ts';

const room = 'p-' + 'a'.repeat(24);
const endpoint = '/games/ws/machine-private/' + 'a'.repeat(24);
let pending = [
  { id: '1'.repeat(16), role: 'editor', expiresAt: Date.UTC(2026, 11, 11) },
  { id: '2'.repeat(16), role: 'viewer', expiresAt: Date.UTC(2026, 11, 11) },
];
const fetchMock = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
  if (path === endpoint + '/invitations') return Response.json(pending);
  if (path === endpoint + '/cancel-invite') {
    const { id } = JSON.parse(String(init?.body));
    pending = pending.filter((entry) => entry.id !== id);
    return new Response(null, { status: 204 });
  }
  return new Response('Not found', { status: 404 });
});
const button = (text: string) => [...document.querySelectorAll('button')].find((entry) => entry.textContent === text)!;

beforeEach(() => vi.stubGlobal('fetch', fetchMock));
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Unused invitation list', () => {
  it('lists invitations and cancels only the confirmed one', async () => {
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await vi.waitFor(() => expect(document.querySelectorAll('li')).toHaveLength(2));
    expect(document.body.textContent).toContain('Viewer');
    await expect(document.body).toBeAccessible();
    document.querySelector<HTMLButtonElement>('li button')!.click();
    await vi.waitFor(() => expect(document.querySelector('fieldset')).toBeTruthy());
    expect(document.querySelector('fieldset p')?.textContent).toContain('Other links and participants keep access');
    document.querySelector<HTMLButtonElement>('fieldset button')!.click();
    await vi.waitFor(() => expect(document.querySelectorAll('li')).toHaveLength(1));
    expect(pending.map((entry) => entry.role)).toEqual(['viewer']);
    expect(document.querySelector('output')?.textContent).toBe('Invitation cancelled. Its link no longer works.');
  });

  it('shows an empty list and a failure without throwing', async () => {
    pending = [];
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('No unused invitations.'));
    fetchMock.mockResolvedValueOnce(new Response('denied', { status: 403 }));
    button('Show unused invitations').click();
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toBe('Could not update invitations. Please try again.'),
    );
  });

  it('ships every label in all nine languages', () => {
    const english = invitationListCopy('en');
    const keys = [
      'refresh',
      'empty',
      'editor',
      'viewer',
      'expires',
      'cancel',
      'confirm',
      'keep',
      'cancelled',
      'failed',
    ] as const;
    const missing = KINETIC_LANGUAGES.flatMap((lang) =>
      keys.filter((key) => !invitationListCopy(lang)[key]).map((key) => lang + '.' + key),
    );
    const same = KINETIC_LANGUAGES.filter((lang) => lang !== 'en').flatMap((lang) =>
      keys.filter((key) => invitationListCopy(lang)[key] === english[key]).map((key) => lang + '.' + key),
    );
    expect(missing).toEqual([]);
    expect(same).toEqual(['es.editor']);
    expect(KINETIC_LANGUAGES.map((lang) => invitationListCopy(lang).lang)).toEqual([...KINETIC_LANGUAGES]);
  });
});
