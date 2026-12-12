// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CAMPAIGN_SERIES } from '../../shared/machine-campaign-series.ts';
import { CampaignPath } from './CampaignPath.tsx';

const series = CAMPAIGN_SERIES[0]!;
const first = series.missions[0]!;
const second = series.missions[1]!;
const next = () => document.querySelector<HTMLButtonElement>('[data-campaign-path-next]');
const replay = () => document.querySelector<HTMLButtonElement>('[data-campaign-path-completed] button');
const onChoose = vi.fn<(id: number) => void>();

afterEach(() => {
  render(null, document.body);
  localStorage.clear();
  onChoose.mockClear();
});

describe('Campaign play-first view', () => {
  it('starts the first curated level without filters or settings', async () => {
    render(
      <CampaignPath series={series} current={-1} connected completed={new Set()} onChoose={onChoose} />,
      document.body,
    );
    expect(next()?.dataset.campaignPathNext).toBe(String(first.id));
    expect(next()?.textContent).toBe('Start mission');
    expect(document.querySelector('#campaign-path-title')?.textContent).toContain('Level 1');
    expect(document.querySelector('[data-campaign-path-completed]')).toBeNull();
    expect(document.querySelector('select, input')).toBeNull();
    next()?.click();
    expect(onChoose).toHaveBeenCalledWith(first.id);
    await expect(document.body).toBeAccessible();
  });

  it('shows the second level and keeps the completed first level replayable', async () => {
    render(
      <CampaignPath series={series} current={first.id} connected completed={new Set([first.id])} onChoose={onChoose} />,
      document.body,
    );
    expect(next()?.dataset.campaignPathNext).toBe(String(second.id));
    expect(document.querySelector('#campaign-path-title')?.textContent).toContain('Level 2');
    expect(document.querySelector('progress')?.value).toBe(1);
    expect(replay()?.disabled).toBe(false);
    expect(replay()?.textContent).toBe('Replay mission');
    replay()?.click();
    next()?.click();
    expect(onChoose.mock.calls).toEqual([[first.id], [second.id]]);
    await expect(document.body).toBeAccessible();
  });

  it('continues the current unfinished level and respects offline restrictions', () => {
    const view = (connected: boolean) => (
      <CampaignPath series={series} current={first.id} connected={connected} completed={new Set()} onChoose={onChoose} />
    );
    render(view(true), document.body);
    expect(next()?.textContent).toBe('Continue');
    render(view(false), document.body);
    expect(next()?.disabled).toBe(true);
    next()?.click();
    expect(onChoose).not.toHaveBeenCalled();
  });

  it('does not invent a next level after completing the campaign', () => {
    const completed = new Set(series.missions.map((mission) => mission.id));
    render(
      <CampaignPath series={series} current={first.id} connected completed={completed} onChoose={onChoose} />,
      document.body,
    );
    expect(next()).toBeNull();
    expect(document.querySelectorAll('[data-campaign-path-completed]')).toHaveLength(series.missions.length);
    expect(document.querySelector('#campaign-path-title')?.textContent).toBe('Campaign complete!');
  });
});
