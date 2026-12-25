import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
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

describe('Paint viewport buttons', () => {
  it('uses identical initial and live markup except for React ownership', () => {
    const initial = renderToStaticMarkup(<ViewportButtons />);
    const live = renderToStaticMarkup(<ViewportButtons commands={commands} />);
    expect(initial).not.toContain('data-paint-react');
    expect(live.match(/data-paint-react=""/g)).toHaveLength(5);
    expect(live.replaceAll(' data-paint-react=""', '')).toBe(initial);
    expect(renderToStaticMarkup(<PaintStatusContents />)).toContain(initial);
  });

  it('preserves wheel labels and zoom limits in the live view', () => {
    const html = renderToStaticMarkup(
      <ViewportButtons
        state={{ percent: 800, canZoomIn: false, canZoomOut: true, wheelMode: 'pan' }}
        commands={commands}
      />,
    );
    expect(html).toContain('800%');
    expect(html).toContain('Wheel: Pan. Click to change mode.');
    expect(html).toMatch(/<button[^>]*id="plus"[^>]*disabled=""/);
    expect(html).not.toMatch(/<button[^>]*id="minus"[^>]*disabled=""/);
  });
});
