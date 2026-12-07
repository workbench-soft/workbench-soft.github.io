// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MissionPartsSummary } from './MissionPartsSummary.tsx';
import { defaultLibraryFilter } from '../../kinetic/library-model.ts';

afterEach(() => render(null, document.body));

describe('Task stock summary', () => {
  it('counts only remaining supplied pieces and types and resets filters', () => {
    const reset = vi.fn<() => void>();
    render(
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
      />,
      document.body,
    );
    expect(document.querySelector('output')?.textContent).toBe('3 pieces left · 2 types');
    document.querySelector('button')?.click();
    expect(reset).toHaveBeenCalledOnce();
  });
});
