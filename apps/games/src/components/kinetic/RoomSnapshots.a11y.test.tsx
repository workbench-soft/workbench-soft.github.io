// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { RoomSnapshots, type SnapshotActions } from './RoomSnapshots.tsx';
import { RoomActivity } from './RoomActivity.tsx';
import type { SnapshotSummary } from '../../shared/machine-room-records.ts';

afterEach(() => render(null, document.body));
const now = Date.UTC(2026, 11, 10, 12);
const id = '11111111-1111-4111-8111-111111111111';
const snapshots: SnapshotSummary[] = [
  { id, name: 'Before ramp', who: 1, role: 'owner', at: now - 120_000, rev: 5, level: -1 },
  {
    id: id.replace(/1/g, '2'),
    name: 'Before ramp',
    who: 2,
    role: 'editor',
    self: true,
    at: now,
    rev: 8,
    level: -1,
    auto: true,
  },
];
const actions = (overrides: Partial<SnapshotActions> = {}): SnapshotActions => ({
  canSave: true,
  canRestore: true,
  canFork: true,
  busy: false,
  status: '',
  onSave: vi.fn<(name: string) => void>(),
  onRestore: vi.fn<(id: string) => void>(),
  onFork: vi.fn<(id: string) => void>(),
  ...overrides,
});
const button = (name: string) =>
  [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === name)!;

it('saves a named snapshot and restores only after a confirm', async () => {
  const props = actions();
  render(<RoomSnapshots snapshots={snapshots} now={now} {...props} />, document.body);
  const input = document.querySelector('input')!;
  expect(input.maxLength).toBe(40);
  act(() => {
    input.value = 'Ramp done';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => {
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  expect(props.onSave).toHaveBeenCalledWith('Ramp done');
  const items = [...document.querySelectorAll('li')].map((li) => li.textContent);
  expect(items[0]).toContain('Before restoring “Before ramp”');
  expect(items[0]).toContain('You');
  expect(items[1]).toContain('Member 1 · Owner');
  act(() => button('Restore Before ramp').click());
  expect(props.onRestore).not.toHaveBeenCalled();
  expect(document.querySelector('fieldset p')?.textContent).toContain('for everyone in the room');
  await expect(document.body).toBeAccessible();
  act(() => button('Confirm restore').click());
  expect(props.onRestore).toHaveBeenCalledWith(id);
  act(() => button('Open Before ramp as a new private workshop').click());
  expect(props.onFork).toHaveBeenCalledWith(id);
});

it('disables actions the room rules or a running machine forbid', async () => {
  render(
    <RoomSnapshots
      snapshots={snapshots}
      now={now}
      {...actions({ canSave: false, canRestore: false, canFork: false })}
    />,
    document.body,
  );
  expect(document.querySelector('input')!.disabled).toBe(true);
  expect([...document.querySelectorAll('button')].every((b) => b.disabled)).toBe(true);
  await expect(document.body).toBeAccessible();
});

it('lists room activity with who, what and when, in the chosen language', async () => {
  const entries = [
    { who: 2, role: 'editor' as const, self: true as const, op: 'put', rev: 9, at: now - 60_000 },
    { who: 0, op: 'edit', rev: 8 },
  ];
  render(<RoomActivity entries={entries} now={now} locale="ru" />, document.body);
  expect(document.querySelector('h3')?.textContent).toBe('Действия в комнате');
  const rows = [...document.querySelectorAll('li')].map((li) => li.textContent);
  expect(rows[0]).toContain('Вы');
  expect(rows[0]).toContain('Деталь добавлена');
  expect(rows[1]).toContain('Гость');
  expect(document.querySelector('time')?.textContent).toBe('1 минуту назад');
  await expect(document.body).toBeAccessible();
  render(<RoomActivity entries={[]} now={now} />, document.body);
  expect(document.body.textContent).toContain('No edits yet.');
});
