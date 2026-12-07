// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampaignProgressScope } from './CampaignProgressScope.tsx';

const select = () => document.querySelector<HTMLSelectElement>('select')!;
const onChange = vi.fn<(shared: boolean) => void>();
afterEach(() => render(null, document.body));

describe('Workshop progress view', () => {
  beforeEach(() => {
    onChange.mockClear();
    render(
      <CampaignProgressScope
        shared={true}
        history={{ completed: [3], stale: true }}
        connected={false}
        onChange={onChange}
      />,
      document.body,
    );
  });

  it('keeps workshop history explicitly separate from personal achievements', () => {
    expect(select().value).toBe('workshop');
    expect(document.querySelector('output')?.textContent).toContain('Last synchronized workshop history');
    expect(document.querySelector('output')?.textContent).toContain('not personal achievements');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Workshop progress view switching to personal achievements', () => {
  beforeEach(() => {
    onChange.mockClear();
    render(
      <CampaignProgressScope
        shared={true}
        history={{ completed: [3], stale: true }}
        connected={false}
        onChange={onChange}
      />,
      document.body,
    );
    select().value = 'device';
    select().dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('requests personal progress exactly once', () => {
    expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Workshop progress view without server history', () => {
  beforeEach(() => {
    render(<CampaignProgressScope shared={false} connected={false} onChange={() => {}} />, document.body);
  });

  it('disables the workshop view when the server did not supply a history', () => {
    expect(select().querySelector<HTMLOptionElement>('option[value="workshop"]')?.disabled).toBe(true);
    expect(select().value).toBe('device');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
