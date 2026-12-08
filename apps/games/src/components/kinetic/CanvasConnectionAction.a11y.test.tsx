// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CanvasConnectionAction } from './CanvasConnectionAction.tsx';

afterEach(() => render(null, document.body));

describe('Canvas connection handoff control', () => {
  it('names both stages and keeps the native action accessible', async () => {
    const onCanvas = vi.fn<() => void>();
    const canvas = { visible: true, sourceId: 'a', started: false, reason: '' };
    render(<CanvasConnectionAction canvas={canvas} onCanvas={onCanvas} />, document.body);
    const button = document.querySelector<HTMLButtonElement>('#connection-on-board')!;
    expect(button.textContent).toBe('Connect on mechanism');
    button.click();
    expect(onCanvas).toHaveBeenCalledOnce();
    await expect(document.body).toBeAccessible();
    render(<CanvasConnectionAction canvas={{ ...canvas, started: true }} onCanvas={onCanvas} />, document.body);
    expect(button.textContent).toBe('Choose destination on mechanism');
    render(
      <CanvasConnectionAction canvas={{ ...canvas, reason: 'Wait for the pending edit.' }} onCanvas={onCanvas} />,
      document.body,
    );
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(document.querySelector('#connection-on-board-help')?.textContent).toBe('Wait for the pending edit.');
    await expect(document.body).toBeAccessible();
  });
});
