// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { RoomPolicyControls } from './RoomPolicyControls.tsx';
import { defaultPolicy, type PolicyPatch } from '../../shared/machine-room-policy.ts';

afterEach(() => render(null, document.body));

it('lets the owner choose each room rule with labelled controls', async () => {
  const change = vi.fn<(patch: PolicyPatch) => void>();
  render(<RoomPolicyControls policy={defaultPolicy()} owner onChange={change} />, document.body);
  const selects = [...document.querySelectorAll<HTMLSelectElement>('select')];
  expect(selects).toHaveLength(3);
  expect(document.querySelector('legend')?.textContent).toBe('Room rules');
  selects[0]!.value = 'owner';
  selects[0]!.dispatchEvent(new Event('change', { bubbles: true }));
  expect(change).toHaveBeenCalledWith({ run: 'owner' });
  await expect(document.body).toBeAccessible();
});

it('shows the rules read-only to other members', async () => {
  const change = vi.fn<(patch: PolicyPatch) => void>();
  render(
    <RoomPolicyControls policy={{ ...defaultPolicy(), mission: 'owner' }} owner={false} onChange={change} />,
    document.body,
  );
  const selects = [...document.querySelectorAll<HTMLSelectElement>('select')];
  expect(selects.every((select) => select.disabled)).toBe(true);
  expect(selects[2]!.value).toBe('owner');
  await expect(document.body).toBeAccessible();
});
