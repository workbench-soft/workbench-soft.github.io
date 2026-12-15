// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAMPAIGN_SERIES, type CampaignSeriesId } from '../../shared/machine-campaign-series.ts';
import { CampaignSelector } from './CampaignSelector.tsx';

const select = vi.fn<(id: CampaignSeriesId) => void>();
const completed = new Set(CAMPAIGN_SERIES[0]!.missions.map((mission) => mission.id));
completed.add(CAMPAIGN_SERIES[1]!.missions[0]!.id);

afterEach(() => {
  render(null, document.body);
  select.mockClear();
});

describe('Campaign selection and trophies', () => {
  beforeEach(() => {
    render(<CampaignSelector completed={completed} onSelect={select} />, document.body);
    for (const card of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-campaign-series]'))) card.click();
  });

  it('shows every independently selectable route with a personal trophy count', () => {
    const cards = document.querySelectorAll<HTMLButtonElement>('[data-campaign-series]');
    expect(cards).toHaveLength(CAMPAIGN_SERIES.length);
    expect(document.querySelector('[data-campaign-trophies]')?.textContent).toContain('1 of 5');
    expect(cards[0]?.textContent).toContain('Trophy earned');
    expect(cards[1]?.textContent).toContain('Continue');
    expect(cards[2]?.textContent).toContain('Start mission');
    expect(document.querySelector('[data-campaign-series="depth"] [data-space-dimension]')?.textContent).toBe('3D');
    expect(document.querySelector('[data-campaign-series="gravity"] [data-space-dimension]')?.textContent).toBe(
      '2D / 3D',
    );
    expect(select.mock.calls.map(([id]) => id)).toEqual(CAMPAIGN_SERIES.map((series) => series.id));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
