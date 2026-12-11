// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Inspector } from './Inspector.tsx';

afterEach(() => render(null, document.body));

describe('Compact inspector groups', () => {
  it.each([false, true])('keeps advanced sections closed on startup (simple=%s)', (simple) => {
    render(<Inspector simple={simple} />, document.body);
    const groups = [...document.querySelectorAll<HTMLDetailsElement>('.inspector-group')];
    expect(groups).toHaveLength(6);
    expect(groups.map((group) => group.open)).toEqual([true, false, false, false, false, false]);
    expect(document.querySelector('#save-status-panel')?.closest('details')).toBeNull();
    const primaryOrder = [...groups[0].querySelector('.inspector-group-body')!.children].map((node) => node.id);
    expect(primaryOrder).toEqual([
      'place-panel',
      'selection-panel',
      'saved-groups-panel',
      'move-panel',
      'edit-panel',
      'selection-details-panel',
      'selection-actions-panel',
      'history-panel',
      'room-records-panel',
    ]);
    const mount = document.querySelector('#connection-panel');
    groups[1].open = true;
    groups[2].open = true;
    render(<Inspector simple={simple} />, document.body);
    expect(groups.slice(0, 3).every((group) => group.open)).toBe(true);
    expect(document.querySelector('#connection-panel')).toBe(mount);
  });
});
