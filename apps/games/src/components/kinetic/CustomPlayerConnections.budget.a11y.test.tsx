// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionConnectionBudget } from './CustomMissionConnectionBudget.tsx';
import { part } from '../../shared/machine-puzzle-builder.ts';
import type { CustomConnections } from '../../shared/machine-custom-connections.ts';

const design = {
  parts: [part('ball', 'ball', 480, 100), part('plank', 'plank', 480, 300), part('mount', 'rigidMount', 600, 300)],
  links: [{ id: 'w', from: 'mount', to: 'plank', length: 120, type: 'weld' as const }],
};
const options = {
  title: 'Hold the plank',
  description: 'Fix the plank.',
  hint: '',
  targetId: 'ball',
  lockedIds: ['plank'],
  x: 480,
  y: 270,
};
const onChange = vi.fn<(connections: CustomConnections | undefined) => void>();
afterEach(() => render(null, document.body));

describe('Custom mission connection budget', () => {
  beforeEach(() => {
    onChange.mockClear();
    render(<CustomMissionConnectionBudget design={design} options={options} onChange={onChange} />, document.body);
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    render(
      <CustomMissionConnectionBudget
        design={design}
        options={{ ...options, connections: { welds: 1 } }}
        onChange={onChange}
      />,
      document.body,
    );
  });

  it('lets the author raise each budget from what the reference uses', () => {
    expect(onChange).toHaveBeenCalledWith({ welds: 1 });
    expect(document.querySelector<HTMLInputElement>('input[name="custom-connections-welds"]')?.min).toBe('1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
