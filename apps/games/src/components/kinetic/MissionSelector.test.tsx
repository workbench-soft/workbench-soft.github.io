// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MissionSelector } from './MissionSelector.tsx';
import { CAMPAIGN_SERIES } from '../../shared/machine-campaign-series.ts';

const onChoose = vi.fn<(level: number) => void>();

afterEach(() => {
  render(null, document.body);
  onChoose.mockClear();
});

describe('Mission picker with a stale sandbox choice', () => {
  beforeEach(() => {
    render(<MissionSelector level={0} connected onChoose={onChoose} />, document.body);
    const select = document.querySelector<HTMLSelectElement>('#level')!;
    select.insertAdjacentHTML('beforeend', '<option value="-1">Free workshop</option>');
    select.value = '-1';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('rejects the sandbox selection and keeps the mission', () => {
    expect(onChoose).not.toHaveBeenCalled();
    expect(document.querySelector<HTMLSelectElement>('#level')?.value).toBe('0');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission picker without sandbox in its choices', () => {
  beforeEach(() => {
    render(<MissionSelector level={0} connected onChoose={onChoose} />, document.body);
  });

  it('omits sandbox from mission choices', () => {
    expect(document.querySelector('option[value="-1"]')).toBeNull();
    const planar = document.querySelector('option[value="0"]');
    expect(planar?.getAttribute('data-space-dimension')).toBe('2D');
    expect(planar?.closest('optgroup')?.label).toContain('2D');
    const spatial = CAMPAIGN_SERIES.find(({ id }) => id === 'depth')!.missions[0]!.id;
    const option = document.querySelector(`option[value="${spatial}"]`);
    expect(option?.getAttribute('data-space-dimension')).toBe('3D');
    expect(option?.closest('optgroup')?.label).toContain('3D');
    expect(option?.textContent).not.toContain('3D ·');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission picker opened from free workshop', () => {
  beforeEach(() => {
    render(<MissionSelector level={-1} connected onChoose={onChoose} />, document.body);
  });

  it('shows sandbox only as the current disabled value', () => {
    expect(document.querySelector<HTMLSelectElement>('#level')?.value).toBe('-1');
    expect(document.querySelector<HTMLOptionElement>('option[value="-1"]')?.disabled).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission picker choosing a mission from free workshop', () => {
  beforeEach(() => {
    render(<MissionSelector level={-1} connected onChoose={onChoose} />, document.body);
    const select = document.querySelector<HTMLSelectElement>('#level')!;
    select.value = '0';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('still allows choosing a mission', () => {
    expect(onChoose).toHaveBeenCalledExactlyOnceWith(0);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
