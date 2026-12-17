// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomRoster } from './RoomRoster.tsx';

const room = 'p-' + 'a'.repeat(24);
const id = (n: number) => `${n}${n}${n}${n}${n}${n}${n}${n}-1111-4111-8111-111111111111`;
const roster = [
  { participantId: id(1), role: 'owner' },
  { participantId: id(2), role: 'editor' },
  { participantId: id(3), role: 'viewer' },
];
const calls: { path: string; body: unknown }[] = [];
const fetchMock = vi.fn<(path: string, init: RequestInit) => Promise<Response>>(async (path, init) => {
  calls.push({ path, body: JSON.parse(String(init.body)) });
  return path.endsWith('/roster') ? Response.json(roster) : new Response('{}');
});
const button = (name: string, index = 0) =>
  Array.from(document.querySelectorAll('button')).filter(
    (b) => (b.getAttribute('aria-label') ?? b.textContent) === name,
  )[index]!;

beforeEach(() => vi.stubGlobal('fetch', fetchMock));
afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
  calls.length = 0;
});

describe('Room ownership confirmation', () => {
  beforeEach(async () => {
    render(<RoomRoster room={room} />, document.body);
    button('Refresh participants').click();
    await act(async () => await new Promise((resolve) => setTimeout(resolve, 0)));
    button('Make owner', 1).click();
    await act(async () => await new Promise((resolve) => setTimeout(resolve, 0)));
  });

  it('asks before handing ownership over', () => {
    expect(calls.some((call) => call.path.endsWith('/transfer'))).toBe(false);
    expect(document.querySelector('fieldset p')?.textContent).toBe(
      'Make Member 3 · Viewer the owner? You stay in the room as an editor.',
    );
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Confirmed room ownership transfer', () => {
  beforeEach(async () => {
    render(<RoomRoster room={room} />, document.body);
    button('Refresh participants').click();
    await act(async () => await new Promise((resolve) => setTimeout(resolve, 0)));
    button('Make owner', 1).click();
    await act(async () => await new Promise((resolve) => setTimeout(resolve, 0)));
    button('Confirm new owner').click();
    await act(async () => await new Promise((resolve) => setTimeout(resolve, 0)));
  });

  it('hands ownership over only after a confirm', () => {
    expect(calls.find((call) => call.path.endsWith('/transfer'))?.body).toEqual({ participantId: id(3) });
    expect(document.querySelector('output')?.textContent).toBe('Ownership handed over. You are now an editor.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
