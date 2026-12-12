// @vitest-environment jsdom
import { render } from 'preact';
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
const forbidden = {
  canSave: false,
  canRestore: false,
  canFork: false,
  busy: false,
  status: '',
  onSave: vi.fn<(name: string) => void>(),
  onRestore: vi.fn<(id: string) => void>(),
  onFork: vi.fn<(id: string) => void>(),
};

afterEach(() => render(null, document.body));

describe('Room snapshots the rules forbid', () => {
  beforeEach(() => {
    render(<RoomSnapshots snapshots={snapshots} now={now} {...forbidden} />, document.body);
  });

  it('disables actions the room rules or a running machine forbid', () => {
    expect(document.querySelector('input')!.disabled).toBe(true);
    expect(document.querySelectorAll('button:enabled')).toHaveLength(0);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
