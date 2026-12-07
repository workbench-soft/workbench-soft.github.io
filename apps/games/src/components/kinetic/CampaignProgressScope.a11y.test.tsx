// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CampaignProgressScope } from './CampaignProgressScope.tsx';

const select = () => document.querySelector<HTMLSelectElement>('select')!;
afterEach(() => render(null, document.body));

describe('Workshop progress view', () => {
  it('keeps workshop history explicitly separate from personal achievements', async () => {
    const onChange = vi.fn<(shared: boolean) => void>();
    render(
      <CampaignProgressScope
        shared={true}
        history={{ completed: [3], stale: true }}
        connected={false}
        onChange={onChange}
      />,
      document.body,
    );
    expect(select().value).toBe('workshop');
    expect(document.querySelector('output')?.textContent).toContain('Last synchronized workshop history');
    expect(document.querySelector('output')?.textContent).toContain('not personal achievements');
    select().value = 'device';
    select().dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
    await expect(document.body).toBeAccessible();
  });

  it('disables the workshop view when the server did not supply a history', () => {
    render(<CampaignProgressScope shared={false} connected={false} onChange={() => {}} />, document.body);
    expect(select().querySelector<HTMLOptionElement>('option[value="workshop"]')?.disabled).toBe(true);
    expect(select().value).toBe('device');
  });
});

it('keeps the verified profile scope separate from local and workshop completions', async () => {
  const onProfile = vi.fn<() => void>();
  const onChange = vi.fn<(shared: boolean) => void>();
  const profile = {
    profileId: 'a'.repeat(32),
    credits: { schemaVersion: 1 as const, catalogVersion: 1 as const, completed: [3] },
  };
  render(
    <CampaignProgressScope
      shared={false}
      history={{ completed: [4], stale: false }}
      connected
      profile={profile}
      profileSelected
      onProfile={onProfile}
      onChange={onChange}
    />,
    document.body,
  );
  expect(select().value).toBe('profile');
  expect(document.querySelector('output')?.textContent).toContain('Verified profile completions only');
  select().dispatchEvent(new Event('change', { bubbles: true }));
  expect(onProfile).toHaveBeenCalledOnce();
  expect(onChange).not.toHaveBeenCalled();
  await expect(document.body).toBeAccessible();
});
