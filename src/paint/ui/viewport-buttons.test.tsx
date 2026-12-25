import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { PaintStatusContents } from './PaintStatusBar';
import { ViewportButtons } from './ViewportControls';
import type { ViewportPort } from './viewport-types';

const commands: ViewportPort['commands'] = {
  zoomIn: vi.fn(),
  zoomOut: vi.fn(),
  actualSize: vi.fn(),
  pan: vi.fn(),
  fit: vi.fn(),
  toggleWheelMode: vi.fn(),
};

describe('Paint status bar before React owns it', () => {
  let body: HTMLElement;
  let status: string;
  let initial: string;
  let live: string;
  beforeEach(() => {
    initial = renderToStaticMarkup(<ViewportButtons />);
    live = renderToStaticMarkup(<ViewportButtons commands={commands} />);
    status = renderToStaticMarkup(<PaintStatusContents />);
    body = renderDocument(status).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('uses identical initial and live markup except for React ownership', () => {
    expect(initial).not.toContain('data-paint-react');
    expect(live.match(/data-paint-react=""/g)).toHaveLength(5);
    expect(live.replaceAll(' data-paint-react=""', '')).toBe(initial);
    expect(status).toContain(initial);
  });
});

describe('Paint viewport buttons at the zoom limit', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <ViewportButtons
        state={{ percent: 800, canZoomIn: false, canZoomOut: true, wheelMode: 'pan' }}
        commands={commands}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('preserves wheel labels and zoom limits', () => {
    expect(html).toContain('800%');
    expect(html).toContain('Wheel: Pan. Click to change mode.');
    expect(html).toMatch(/<button[^>]*id="plus"[^>]*disabled=""/);
    expect(html).not.toMatch(/<button[^>]*id="minus"[^>]*disabled=""/);
  });
});
