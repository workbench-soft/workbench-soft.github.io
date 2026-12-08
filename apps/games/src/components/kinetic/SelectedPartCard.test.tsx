// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SelectedPartCard } from './SelectedPartCard.tsx';
import { selectionContextModel, type SelectionContextAction } from '../../kinetic/selection-context-model.ts';
import { selectionDetails } from '../../kinetic/selection-model.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

afterEach(() => render(null, document.body));

describe('Selected part card', () => {
  it('shows the correct illustration and routes existing actions without editing', () => {
    const pulley = part('p', 'pulleyDrive', 0, 0);
    const onAction = vi.fn<(action: SelectionContextAction) => void>();
    render(
      <SelectedPartCard
        model={selectionContextModel(pulley, [], 1, -1)!}
        details={selectionDetails(pulley)!}
        onAction={onAction}
      />,
      document.body,
    );
    expect(document.querySelector('#selected-part-card svg')).not.toBeNull();
    expect(document.querySelector('#context-connections')?.textContent).toBe('Belt connections');
    document.querySelector<HTMLButtonElement>('#context-connections')?.click();
    document.querySelector<HTMLButtonElement>('#context-settings')?.click();
    document.querySelector<HTMLButtonElement>('#context-fit')?.click();
    expect(onAction.mock.calls).toEqual([['connections'], ['settings'], ['fit']]);
    render(
      <SelectedPartCard
        model={selectionContextModel(pulley, [], 2, -1)!}
        details={selectionDetails(pulley)!}
        onAction={onAction}
      />,
      document.body,
    );
    expect(document.querySelector('#context-settings')).toBeNull();
    expect(document.querySelector('#context-connections')).toBeNull();
    expect(document.querySelector('#context-fit')?.textContent).toBe('Show selection on mechanism');
  });
});
