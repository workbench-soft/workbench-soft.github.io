// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomSnapshots } from './RoomSnapshots.tsx';
import type { SnapshotSummary } from '../../shared/machine-room-records.ts';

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
const props = {
  canSave: true,
  canRestore: true,
  canFork: true,
  busy: false,
  status: '',
  onSave: vi.fn<(name: string) => void>(),
  onRestore: vi.fn<(id: string) => void>(),
  onFork: vi.fn<(id: string) => void>(),
};
const button = (name: string) =>
  Array.from(document.querySelectorAll('button')).find(
    (b) => (b.getAttribute('aria-label') ?? b.textContent) === name,
  )!;

afterEach(() => render(null, document.body));

describe('Room snapshot restore confirmation', () => {
  beforeEach(() => {
    props.onRestore.mockClear();
    render(<RoomSnapshots snapshots={snapshots} now={now} {...props} />, document.body);
    act(() => button('Restore Before ramp').click());
  });

  it('restores only after a confirm', () => {
    expect(props.onRestore).not.toHaveBeenCalled();
    expect(document.querySelector('fieldset p')?.textContent).toContain('for everyone in the room');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Confirmed room snapshot restore and fork', () => {
  beforeEach(() => {
    props.onRestore.mockClear();
    props.onFork.mockClear();
    render(<RoomSnapshots snapshots={snapshots} now={now} {...props} />, document.body);
    act(() => button('Restore Before ramp').click());
    act(() => button('Confirm restore').click());
    act(() => button('Open Before ramp as a new private workshop').click());
  });

  it('restores the confirmed snapshot and opens it as a private workshop', () => {
    expect(props.onRestore).toHaveBeenCalledWith(id);
    expect(props.onFork).toHaveBeenCalledWith(id);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
