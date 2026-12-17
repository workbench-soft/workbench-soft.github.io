// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAMPAIGN_SERIES } from '../../shared/machine-campaign-series.ts';
import { CampaignPath } from './CampaignPath.tsx';

const series = CAMPAIGN_SERIES[0]!;
const first = series.missions[0]!;
const second = series.missions[1]!;
const all = new Set(series.missions.map((mission) => mission.id));
const next = () => document.querySelector<HTMLButtonElement>('[data-campaign-path-next]');
const title = () => document.querySelector('#campaign-path-title')?.textContent;
const onChoose = vi.fn<(id: number) => void>();

afterEach(() => {
  render(null, document.body);
  localStorage.clear();
  onChoose.mockClear();
});

describe('Campaign play-first view', () => {
  beforeEach(() => {
    render(
      <CampaignPath series={series} current={-1} completed={new Set()} connected onChoose={onChoose} />,
      document.body,
    );
    document.querySelector<HTMLButtonElement>('[data-campaign-path-next]')?.click();
  });
  it('starts the first curated level without filters or settings', () => {
    expect(next()?.dataset.campaignPathNext).toBe(String(first.id));
    expect(next()?.textContent).toBe('Start mission');
    expect(title()).toContain('Level 1');
    expect(document.querySelector('[data-campaign-path-completed], select, input')).toBeNull();
    expect(onChoose).toHaveBeenCalledWith(first.id);
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Campaign path after the first level', () => {
  beforeEach(() => {
    render(
      <CampaignPath series={series} current={first.id} completed={new Set([first.id])} connected onChoose={onChoose} />,
      document.body,
    );
    document.querySelector<HTMLButtonElement>('[data-campaign-path-completed] button')?.click();
    document.querySelector<HTMLButtonElement>('[data-campaign-path-next]')?.click();
  });
  it('shows the second level and keeps the completed first level replayable', () => {
    const replay = document.querySelector<HTMLButtonElement>('[data-campaign-path-completed] button');
    expect(next()?.dataset.campaignPathNext).toBe(String(second.id));
    expect(title()).toContain('Level 2');
    expect(document.querySelector('progress')?.value).toBe(1);
    expect(replay?.disabled).toBe(false);
    expect(replay?.textContent).toBe('Replay mission');
    expect(onChoose.mock.calls).toEqual([[first.id], [second.id]]);
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Campaign path offline on an unfinished level', () => {
  beforeEach(() => {
    render(
      <CampaignPath series={series} current={first.id} completed={new Set()} connected={false} onChoose={onChoose} />,
      document.body,
    );
    document.querySelector<HTMLButtonElement>('[data-campaign-path-next]')?.click();
  });
  it('continues the current level but respects offline restrictions', () => {
    expect(next()?.textContent).toBe('Continue');
    expect(next()?.disabled).toBe(true);
    expect(onChoose).not.toHaveBeenCalled();
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Completed campaign path', () => {
  beforeEach(() => {
    render(
      <CampaignPath series={series} current={first.id} completed={all} connected onChoose={onChoose} />,
      document.body,
    );
  });
  it('does not invent a next level after completing the campaign', () => {
    expect(next()).toBeNull();
    expect(document.querySelectorAll('[data-campaign-path-completed]')).toHaveLength(series.missions.length);
    expect(title()).toBe('Campaign complete!');
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
