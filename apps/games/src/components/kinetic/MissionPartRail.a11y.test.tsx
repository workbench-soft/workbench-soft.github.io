// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { MissionPartRail } from './MissionPartRail.tsx';
import type { Kind } from '../../shared/machine.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';

vi.mock('../../kinetic/panel-ui.ts', () => ({
  closeCompactPanels: vi.fn<() => boolean>(),
  focusWorkbench: vi.fn<() => void>(),
}));

const onSelect = vi.fn<(kind: Kind) => void>();
const rows: LibraryRow[] = [
  { kind: 'ball', allowed: true, available: 2, label: '2 left' },
  { kind: 'ramp', allowed: true, available: 0, label: '0 left' },
  { kind: 'beam', allowed: false, available: 0, label: 'Not in this mission' },
];
const show = () =>
  render(<MissionPartRail rows={rows} selected={null} canEdit onSelect={onSelect} reason="" />, document.body);
// The first load compiles the file, so it can take longer than the default second.
const loadTime = { timeout: 8_000 };
const press = (selector: string) => act(() => document.querySelector<HTMLButtonElement>(selector)!.click());
// The details load on demand.
async function openDetails() {
  await press('.mission-part-about');
  await vi.waitFor(() => {
    if (!document.querySelector('#part-purpose-ball')) throw new Error('The part details did not load');
  }, loadTime);
}

afterEach(() => {
  render(null, document.body);
  onSelect.mockClear();
});

describe('Mobile mission part rail', () => {
  beforeEach(() => {
    show();
  });

  it('shows stock and hides parts outside the mission', () => {
    expect(document.querySelector('[data-kind="ball"] [data-stock]')?.textContent).toBe('2');
    expect(document.querySelector<HTMLButtonElement>('[data-kind="ramp"]')?.disabled).toBe(true);
    expect(document.querySelector('[data-kind="beam"]')).toBeNull();
    expect(document.querySelector('#mission-part-detail')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mobile mission part details', () => {
  beforeEach(async () => {
    show();
    await openDetails();
  });

  it('explains the part without selecting it', () => {
    expect(document.querySelector('.mission-part-about')?.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('#part-purpose-ball')?.textContent).toBeTruthy();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mobile mission part choice', () => {
  beforeEach(async () => {
    show();
    await openDetails();
    await press('[data-kind="ball"]');
  });

  it('selects the part once and closes the details', () => {
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('ball');
    expect(document.querySelector('#mission-part-detail')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
