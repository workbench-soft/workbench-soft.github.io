// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MissionPartsSummary } from './MissionPartsSummary.tsx';
import { defaultLibraryFilter } from '../../kinetic/library-model.ts';

const reset = vi.fn<() => void>();
const summary = () => (
  <MissionPartsSummary
    rows={[
      { kind: 'ball', allowed: true, available: 2, label: '2 left' },
      { kind: 'ramp', allowed: true, available: 1, label: '1 left' },
      { kind: 'crate', allowed: false, available: 5, label: 'Not in this mission' },
      { kind: 'beam', allowed: true, available: 0, label: '0 left' },
    ]}
    filter={{ ...defaultLibraryFilter, query: 'ball' }}
    scope="all"
    onReset={reset}
  />
);

afterEach(() => render(null, document.body));

describe('Task stock summary', () => {
  beforeEach(() => {
    reset.mockClear();
    render(summary(), document.body);
  });

  it('counts only remaining supplied pieces and types', () => {
    expect(document.querySelector('output')?.textContent).toBe('3 pieces left · 2 types');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Task stock filter reset', () => {
  beforeEach(() => {
    reset.mockClear();
    render(summary(), document.body);
    document.querySelector('button')?.click();
  });

  it('resets filters', () => {
    expect(reset).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
