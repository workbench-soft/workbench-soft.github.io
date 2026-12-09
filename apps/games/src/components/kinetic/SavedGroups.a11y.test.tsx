// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SavedGroups } from './SavedGroups.tsx';
import type { SavedGroupsModel } from '../../kinetic/saved-groups-model.ts';

const model: SavedGroupsModel = {
  groups: [{ id: 'assembly', members: ['a', 'b'] }],
  ids: ['a', 'b'],
  active: 'assembly',
  member: undefined,
  options: [
    { id: 'a', label: 'Ball' },
    { id: 'b', label: 'Ramp' },
  ],
  canGroup: false,
  editable: false,
};

afterEach(() => render(null, document.body));
describe('Saved group member selection', () => {
  const onMember = vi.fn<(id: string) => void>();

  beforeEach(() => {
    onMember.mockClear();
    render(
      <SavedGroups
        model={model}
        onSelect={vi.fn<(id: string) => void>()}
        onMember={onMember}
        onCreate={() => false}
        onRemove={vi.fn<(id: string) => void>()}
      />,
      document.body,
    );
    const member = document.querySelector<HTMLSelectElement>('#saved-group-member')!;
    member.value = 'b';
    member.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('selects one member and explains unavailable ungrouping', () => {
    expect(onMember).toHaveBeenCalledWith('b');
    const ungroup = document.querySelector<HTMLButtonElement>('button')!;
    expect(ungroup.disabled).toBe(true);
    expect(ungroup.getAttribute('aria-describedby')).toBe('saved-groups-unavailable');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
