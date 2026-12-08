// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampaignProgressScope } from './CampaignProgressScope.tsx';

const onProfile = vi.fn<() => void>();
const onScopeChange = vi.fn<(shared: boolean) => void>();
const profile = {
  profileId: 'a'.repeat(32),
  credits: { schemaVersion: 1 as const, catalogVersion: 1 as const, completed: [3] },
};

afterEach(() => render(null, document.body));

describe('Verified profile progress', () => {
  beforeEach(() => {
    onProfile.mockClear();
    onScopeChange.mockClear();
    render(
      <CampaignProgressScope
        shared={false}
        history={{ completed: [4], stale: false }}
        connected
        profile={profile}
        profileSelected
        onProfile={onProfile}
        onChange={onScopeChange}
      />,
      document.body,
    );
  });

  it('keeps verified completions separate from local and workshop completions', () => {
    expect(document.querySelector<HTMLSelectElement>('select')?.value).toBe('profile');
    expect(document.querySelector('output')?.textContent).toContain('Verified profile completions only');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Verified profile progress selection', () => {
  beforeEach(() => {
    onProfile.mockClear();
    onScopeChange.mockClear();
    render(
      <CampaignProgressScope
        shared={false}
        history={{ completed: [4], stale: false }}
        connected
        profile={profile}
        profileSelected
        onProfile={onProfile}
        onChange={onScopeChange}
      />,
      document.body,
    );
    document.querySelector<HTMLSelectElement>('select')!.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('requests only the verified profile scope', () => {
    expect(onProfile).toHaveBeenCalledOnce();
    expect(onScopeChange).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
