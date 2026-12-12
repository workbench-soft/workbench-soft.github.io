// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CanvasConnectionAction } from './CanvasConnectionAction.tsx';

const onCanvas = vi.fn<() => void>();
const canvas = { visible: true, sourceId: 'a', started: false, reason: '' };
const button = () => document.querySelector<HTMLButtonElement>('#connection-on-board')!;

afterEach(() => render(null, document.body));

describe('Canvas connection handoff start', () => {
  beforeEach(() => {
    onCanvas.mockClear();
    render(<CanvasConnectionAction canvas={canvas} onCanvas={onCanvas} />, document.body);
    document.querySelector<HTMLButtonElement>('#connection-on-board')!.click();
  });

  it('names the first stage and starts the canvas connection', () => {
    expect(button().textContent).toBe('Connect on mechanism');
    expect(onCanvas).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Canvas connection handoff destination', () => {
  beforeEach(() => {
    render(<CanvasConnectionAction canvas={canvas} onCanvas={onCanvas} />, document.body);
    render(<CanvasConnectionAction canvas={{ ...canvas, started: true }} onCanvas={onCanvas} />, document.body);
  });

  it('names the second stage on the same native button', () => {
    expect(button().textContent).toBe('Choose destination on mechanism');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Canvas connection handoff blocked', () => {
  beforeEach(() => {
    render(
      <CanvasConnectionAction canvas={{ ...canvas, reason: 'Wait for the pending edit.' }} onCanvas={onCanvas} />,
      document.body,
    );
  });

  it('keeps the native action focusable and explains the reason', () => {
    expect(button().getAttribute('aria-disabled')).toBe('true');
    expect(document.querySelector('#connection-on-board-help')?.textContent).toBe('Wait for the pending edit.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
