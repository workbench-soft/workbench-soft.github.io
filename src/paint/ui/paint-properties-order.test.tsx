import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { PaintProperties } from './PaintProperties';

it('puts the active tool controls before layers and optional keyboard reference', () => {
  const html = renderToStaticMarkup(<PaintProperties />);
  const color = html.indexOf('id="color"');
  const size = html.indexOf('id="size"');
  expect(color).toBeGreaterThan(0);
  expect(size).toBeGreaterThan(0);
  expect(html.indexOf('id="layerList"')).toBeGreaterThan(color);
  expect(html.indexOf('id="modifierHints"')).toBeGreaterThan(size);
  expect(html).toContain('<details><summary>Keyboard shortcuts</summary>');
});
