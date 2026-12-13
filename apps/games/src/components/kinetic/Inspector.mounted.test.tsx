// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Inspector } from './Inspector.tsx';

const primaryOrder = [
  'place-panel',
  'selection-panel',
  'saved-groups-panel',
  'move-panel',
  'edit-panel',
  'selection-details-panel',
  'selection-actions-panel',
  'history-panel',
  'room-records-panel',
];
const groups = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('.inspector-group'));
afterEach(() => render(null, document.body));

describe('Compact inspector groups on startup (simple=false)', () => {
  beforeEach(() => {
    render(<Inspector simple={false} />, document.body);
  });

  it('keeps advanced sections closed on startup', () => {
    expect(groups()).toHaveLength(6);
    expect(Array.from(groups(), (group) => group.open)).toEqual([true, false, false, false, false, false]);
    expect(document.querySelector('#save-status-panel')?.closest('details')).toBeNull();
    expect(Array.from(groups()[0].querySelector('.inspector-group-body')!.children, (node) => node.id)).toEqual(
      primaryOrder,
    );
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Compact inspector groups on startup (simple=true)', () => {
  beforeEach(() => {
    render(<Inspector simple={true} />, document.body);
  });

  it('keeps advanced sections closed on startup', () => {
    expect(groups()).toHaveLength(6);
    expect(Array.from(groups(), (group) => group.open)).toEqual([true, false, false, false, false, false]);
    expect(document.querySelector('#save-status-panel')?.closest('details')).toBeNull();
    expect(Array.from(groups()[0].querySelector('.inspector-group-body')!.children, (node) => node.id)).toEqual(
      primaryOrder,
    );
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
