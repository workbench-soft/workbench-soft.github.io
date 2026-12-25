import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { PaintProperties } from './PaintProperties';
import { PaintShortcutHelp } from './PaintShortcutHelp';

describe('Paint sidebar on startup', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<PaintProperties />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('puts the active tool controls before layers without a keyboard reference', () => {
    const color = html.indexOf('id="color"');
    const size = html.indexOf('id="size"');
    expect(color).toBeGreaterThan(0);
    expect(size).toBeGreaterThan(0);
    expect(html.indexOf('id="layerList"')).toBeGreaterThan(color);
    expect(html).not.toContain('id="modifierHints"');
    expect(html).not.toContain('Keyboard shortcuts');
  });
});

describe('Paint shortcut reference', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<PaintShortcutHelp />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('is labelled, non-modal and outside the sidebar', () => {
    expect(html).toContain('id="shortcutHelpButton"');
    // HTML attribute names are case-insensitive; React SSR keeps the JSX casing.
    expect(html).toMatch(/popovertarget="shortcutHelpPanel"/i);
    expect(html).toContain('popover="auto"');
    expect(html).toContain('aria-modal="false"');
    expect(html).toContain('id="modifierHints"');
    expect(html).toContain('id="canvasHelp"');
  });
});
