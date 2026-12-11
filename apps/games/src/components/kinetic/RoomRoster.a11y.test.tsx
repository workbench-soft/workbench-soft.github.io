// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { RoomRoster } from './RoomRoster.tsx';

const room = 'p-' + 'a'.repeat(24);
const id = (n: number) => `${n}${n}${n}${n}${n}${n}${n}${n}-1111-4111-8111-111111111111`;
const roster = [
  { participantId: id(1), role: 'owner' },
  { participantId: id(2), role: 'editor' },
  { participantId: id(3), role: 'viewer' },
];
const calls: { path: string; body: unknown }[] = [];

afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
  calls.length = 0;
});

function stubRoom() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string, init: RequestInit) => {
      calls.push({ path, body: JSON.parse(String(init.body)) });
      return path.endsWith('/roster') ? Response.json(roster) : new Response('{}');
    }),
  );
}
const settle = () => act(async () => await new Promise((resolve) => setTimeout(resolve, 0)));
const button = (name: string, index = 0) =>
  [...document.querySelectorAll('button')].filter((b) => (b.getAttribute('aria-label') ?? b.textContent) === name)[
    index
  ]!;

it('lists members by position and role, and makes an editor read-only', async () => {
  stubRoom();
  render(<RoomRoster room={room} />, document.body);
  button('Refresh participants').click();
  await settle();
  const rows = [...document.querySelectorAll('li')].map((li) => li.textContent);
  expect(rows[0]).toBe('Member 1 · Owner');
  expect(document.body.textContent).not.toContain(id(2));
  await expect(document.body).toBeAccessible();
  button('Make read-only').click();
  await settle();
  expect(calls.find((call) => call.path.endsWith('/role'))?.body).toEqual({ participantId: id(2), role: 'viewer' });
  expect(document.querySelector('output')?.textContent).toBe('Role changed.');
  expect(button('Allow editing')).toBeDefined();
});

it('hands ownership over only after a confirm', async () => {
  stubRoom();
  render(<RoomRoster room={room} />, document.body);
  button('Refresh participants').click();
  await settle();
  button('Make owner', 1).click();
  await settle();
  expect(calls.some((call) => call.path.endsWith('/transfer'))).toBe(false);
  expect(document.querySelector('fieldset p')?.textContent).toBe(
    'Make Member 3 · Viewer the owner? You stay in the room as an editor.',
  );
  await expect(document.body).toBeAccessible();
  button('Confirm new owner').click();
  await settle();
  expect(calls.find((call) => call.path.endsWith('/transfer'))?.body).toEqual({ participantId: id(3) });
  expect(document.querySelector('output')?.textContent).toBe('Ownership handed over. You are now an editor.');
});
