import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { PaintProperties } from './PaintProperties';
import { PaintShortcutHelp } from './PaintShortcutHelp';

it('puts the active tool controls before layers without a keyboard reference in the sidebar', () => {
  const html = renderToStaticMarkup(<PaintProperties />);
  const color = html.indexOf('id="color"');
  const size = html.indexOf('id="size"');
  expect(color).toBeGreaterThan(0);
  expect(size).toBeGreaterThan(0);
  expect(html.indexOf('id="layerList"')).toBeGreaterThan(color);
  expect(html).not.toContain('id="modifierHints"');
  expect(html).not.toContain('Keyboard shortcuts');
});

it('provides a labelled, non-modal shortcut reference outside the sidebar', () => {
  const html = renderToStaticMarkup(<PaintShortcutHelp />);
  expect(html).toContain('id="shortcutHelpButton"');
  // HTML attribute names are case-insensitive; React SSR keeps the JSX casing.
  expect(html).toMatch(/popovertarget="shortcutHelpPanel"/i);
  expect(html).toContain('popover="auto"');
  expect(html).toContain('aria-modal="false"');
  expect(html).toContain('id="modifierHints"');
  expect(html).toContain('id="canvasHelp"');
});
