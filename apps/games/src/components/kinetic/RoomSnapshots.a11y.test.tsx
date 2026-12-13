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
const items = () => Array.from(document.querySelectorAll('li')).map((li) => li.textContent);

afterEach(() => render(null, document.body));

describe('Named room snapshot save', () => {
  beforeEach(() => {
    props.onSave.mockClear();
    render(<RoomSnapshots snapshots={snapshots} now={now} {...props} />, document.body);
    act(() => {
      document.querySelector('input')!.value = 'Ramp done';
      document.querySelector('input')!.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
  });

  it('saves a named snapshot and lists who saved each one', () => {
    expect(document.querySelector('input')!.maxLength).toBe(40);
    expect(props.onSave).toHaveBeenCalledWith('Ramp done');
    expect(items()[0]).toContain('Before restoring “Before ramp”');
    expect(items()[0]).toContain('You');
    expect(items()[1]).toContain('Member 1 · Owner');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
