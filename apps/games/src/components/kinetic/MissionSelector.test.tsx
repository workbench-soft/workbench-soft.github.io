// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MissionSelector } from './MissionSelector.tsx';

const onChoose = vi.fn<(level: number) => void>();
const selector = () => document.querySelector<HTMLSelectElement>('#level')!;

afterEach(() => {
  render(null, document.body);
  onChoose.mockClear();
});

describe('Mission picker cannot enter free workshop', () => {
  it('omits sandbox from mission choices and rejects a stale sandbox selection', () => {
    render(<MissionSelector level={0} connected onChoose={onChoose} />, document.body);
    expect(selector().querySelector('option[value="-1"]')).toBeNull();
    selector().add(new Option('Free workshop', '-1'));
    selector().value = '-1';
    selector().dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChoose).not.toHaveBeenCalled();
    expect(selector().value).toBe('0');
  });

  it('shows sandbox only as the current disabled value and still allows choosing a mission', () => {
    render(<MissionSelector level={-1} connected onChoose={onChoose} />, document.body);
    expect(selector().value).toBe('-1');
    expect(selector().querySelector<HTMLOptionElement>('option[value="-1"]')?.disabled).toBe(true);
    selector().value = '0';
    selector().dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChoose).toHaveBeenCalledExactlyOnceWith(0);
  });
});
