// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomPolicyControls } from './RoomPolicyControls.tsx';
import { defaultPolicy, type PolicyPatch } from '../../shared/machine-room-policy.ts';

const change = vi.fn<(patch: PolicyPatch) => void>();
const policy = defaultPolicy();
const ownerMission = { ...policy, mission: 'owner' as const };
const selects = () => Array.from(document.querySelectorAll<HTMLSelectElement>('select'));

afterEach(() => render(null, document.body));

describe('Room rules for the owner', () => {
  beforeEach(() => {
    render(<RoomPolicyControls policy={policy} owner onChange={change} />, document.body);
  });

  it('lets the owner choose each room rule with labelled controls', () => {
    expect(selects()).toHaveLength(3);
    expect(document.querySelector('legend')?.textContent).toBe('Room rules');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room rule change by the owner', () => {
  beforeEach(() => {
    change.mockClear();
    render(<RoomPolicyControls policy={policy} owner onChange={change} />, document.body);
    const run = document.querySelector<HTMLSelectElement>('select')!;
    run.value = 'owner';
    run.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('sends the chosen rule', () => {
    expect(change).toHaveBeenCalledWith({ run: 'owner' });
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room rules for other members', () => {
  beforeEach(() => {
    render(<RoomPolicyControls policy={ownerMission} owner={false} onChange={change} />, document.body);
  });

  it('shows the rules read-only to other members', () => {
    expect(document.querySelectorAll('select:enabled')).toHaveLength(0);
    expect(selects()[2]!.value).toBe('owner');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
