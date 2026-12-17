// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { MissionPartRail } from './MissionPartRail.tsx';
import type { Kind } from '../../shared/machine.ts';

vi.mock('../../kinetic/panel-ui.ts', () => ({
  closeCompactPanels: vi.fn<() => boolean>(),
  focusWorkbench: vi.fn<() => void>(),
}));

afterEach(() => render(null, document.body));

describe('Mobile mission part rail', () => {
  it('shows stock, separates information from placement and exposes accessible controls', async () => {
    const onSelect = vi.fn<(kind: Kind) => void>();
    render(
      <MissionPartRail
        rows={[
          { kind: 'ball', allowed: true, available: 2, label: '2 left' },
          { kind: 'ramp', allowed: true, available: 0, label: '0 left' },
          { kind: 'beam', allowed: false, available: 0, label: 'Not in this mission' },
        ]}
        selected={null}
        canEdit
        onSelect={onSelect}
        reason=""
      />,
      document.body,
    );
    const ball = document.querySelector<HTMLButtonElement>('[data-kind="ball"]')!;
    const about = document.querySelector<HTMLButtonElement>('.mission-part-about')!;
    expect(ball.querySelector('[data-stock]')?.textContent).toBe('2');
    expect(document.querySelector<HTMLButtonElement>('[data-kind="ramp"]')?.disabled).toBe(true);
    expect(document.querySelector('[data-kind="beam"]')).toBeNull();
    expect(document.querySelector('#mission-part-detail')).toBeNull();
    await expect(document.body).toBeAccessible();
    act(() => {
      about.click();
    });
    expect(about.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('#part-purpose-ball')?.textContent).toBeTruthy();
    expect(onSelect).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    act(() => {
      ball.click();
    });
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('ball');
    expect(document.querySelector('#mission-part-detail')).toBeNull();
  });
});
