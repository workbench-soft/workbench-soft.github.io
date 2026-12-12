// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SelectedPartCard } from './SelectedPartCard.tsx';
import { selectionContextModel, type SelectionContextAction } from '../../kinetic/selection-context-model.ts';
import { selectionDetails } from '../../kinetic/selection-model.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const pulley = part('p', 'pulleyDrive', 0, 0);
const single = selectionContextModel(pulley, [], 1, -1)!;
const group = selectionContextModel(pulley, [], 2, -1)!;
const details = selectionDetails(pulley)!;
const onAction = vi.fn<(action: SelectionContextAction) => void>();

afterEach(() => render(null, document.body));

describe('Selected part card', () => {
  beforeEach(() => {
    render(<SelectedPartCard model={single} details={details} onAction={onAction} />, document.body);
  });

  it('shows the correct illustration', () => {
    expect(document.querySelector('#selected-part-card svg')).not.toBeNull();
    expect(document.querySelector('#context-connections')?.textContent).toBe('Belt connections');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Selected part card actions', () => {
  beforeEach(() => {
    onAction.mockClear();
    render(<SelectedPartCard model={single} details={details} onAction={onAction} />, document.body);
    document.querySelector<HTMLButtonElement>('#context-connections')?.click();
    document.querySelector<HTMLButtonElement>('#context-settings')?.click();
    document.querySelector<HTMLButtonElement>('#context-fit')?.click();
  });

  it('routes existing actions without editing', () => {
    expect(onAction.mock.calls).toEqual([['connections'], ['settings'], ['fit']]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Selected part card for a group', () => {
  beforeEach(() => {
    render(<SelectedPartCard model={single} details={details} onAction={onAction} />, document.body);
    render(<SelectedPartCard model={group} details={details} onAction={onAction} />, document.body);
  });

  it('offers only the fit action for several parts', () => {
    expect(document.querySelector('#context-settings')).toBeNull();
    expect(document.querySelector('#context-connections')).toBeNull();
    expect(document.querySelector('#context-fit')?.textContent).toBe('Show selection on mechanism');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
