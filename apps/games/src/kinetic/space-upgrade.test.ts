import { describe, expect, it, vi } from 'vitest';

const feedback = vi.hoisted(() => vi.fn<(id: string, value: string) => void>());
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: feedback }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));

const { spaceUpgradeClosed } = await import('./space-upgrade.ts');
const { SPACE_UPGRADE_CLOSE } = await import('../shared/machine-space.ts');
type State = Parameters<typeof spaceUpgradeClosed>[0];

describe('spatial room upgrade notice', () => {
  it('stops reconnecting and shows the translated notice on the upgrade close code', () => {
    const s = { membershipDenied: false } as State;
    expect(spaceUpgradeClosed(s, 1006)).toBe(false);
    expect(s.membershipDenied).toBe(false);
    expect(spaceUpgradeClosed(s, SPACE_UPGRADE_CLOSE)).toBe(true);
    expect(s.membershipDenied).toBe(true);
    expect(feedback).toHaveBeenCalledWith('notice', expect.stringContaining('3D'));
  });
});
