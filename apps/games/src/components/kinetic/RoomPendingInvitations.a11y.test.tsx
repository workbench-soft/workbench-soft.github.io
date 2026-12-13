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
const waitForRows = (count: number) =>
  vi.waitFor(() => {
    if (document.querySelectorAll('li').length !== count) throw new Error('The invitation list has not updated yet');
  });

beforeEach(() => {
  pending = invitations;
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
});

describe('Unused invitation list', () => {
  beforeEach(async () => {
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await waitForRows(2);
  });

  it('lists invitations', () => {
    expect(document.body.textContent).toContain('Viewer');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Invitation cancel confirmation', () => {
  beforeEach(async () => {
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await waitForRows(2);
    document.querySelector<HTMLButtonElement>('li button')!.click();
    await vi.waitFor(() => {
      if (!document.querySelector('fieldset')) throw new Error('The confirmation has not opened yet');
    });
  });

  it('explains that other links keep access', () => {
    expect(document.querySelector('fieldset p')?.textContent).toContain('Other links and participants keep access');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Confirmed invitation cancel', () => {
  beforeEach(async () => {
    render(<RoomPendingInvitations room={room} locale="en" />, document.body);
    button('Show unused invitations').click();
    await waitForRows(2);
    document.querySelector<HTMLButtonElement>('li button')!.click();
    await vi.waitFor(() => {
      if (!document.querySelector('fieldset')) throw new Error('The confirmation has not opened yet');
    });
    document.querySelector<HTMLButtonElement>('fieldset button')!.click();
    await waitForRows(1);
  });

  it('cancels only the confirmed invitation', () => {
    expect(pending.map((entry) => entry.role)).toEqual(['viewer']);
    expect(document.querySelector('output')?.textContent).toBe('Invitation cancelled. Its link no longer works.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
