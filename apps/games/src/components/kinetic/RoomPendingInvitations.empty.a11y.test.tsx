// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomPendingInvitations } from './RoomPendingInvitations.tsx';

const room = 'p-' + 'a'.repeat(24);
const endpoint = '/games/ws/machine-private/' + 'a'.repeat(24);
const invitations = [
  { id: '1'.repeat(16), role: 'editor', expiresAt: Date.UTC(2026, 11, 11) },
  { id: '2'.repeat(16), role: 'viewer', expiresAt: Date.UTC(2026, 11, 11) },
];
let pending = invitations;
const fetchMock = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>(async (path, init) => {
  if (path === endpoint + '/invitations') return Response.json(pending);
  if (path === endpoint + '/cancel-invite') {
    const { id } = JSON.parse(String(init?.body));
    pending = pending.filter((entry) => entry.id !== id);
    return new Response(null, { status: 204 });
  }
  return new Response('Not found', { status: 404 });
});
const button = (text: string) =>
  Array.from(document.querySelectorAll('button')).find((entry) => entry.textContent === text)!;

beforeEach(() => {
  pending = invitations;
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Empty invitation list', () => {
  beforeEach(async () => {
    pending = [];
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await vi.waitFor(() => {
      if (document.querySelector('p')?.textContent !== 'No unused invitations.')
        throw new Error('The list has not loaded yet');
    });
  });

  it('shows an empty list', () => {
    expect(document.body.textContent).toContain('No unused invitations.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Invitation list failure', () => {
  beforeEach(async () => {
    pending = [];
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await vi.waitFor(() => {
      if (document.querySelector('p')?.textContent !== 'No unused invitations.')
        throw new Error('The list has not loaded yet');
    });
    fetchMock.mockResolvedValueOnce(new Response('denied', { status: 403 }));
    button('Show unused invitations').click();
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== 'Could not update invitations. Please try again.') {
        throw new Error('The failure has not shown yet');
      }
    });
  });

  it('shows a failure without throwing', () => {
    expect(document.querySelector('output')?.textContent).toBe('Could not update invitations. Please try again.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
