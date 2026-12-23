import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { toolShortcuts } from '../engine/tool-presentation';
import { PaintTools } from './ToolPaletteContent';

it('announces each tool shortcut on its palette button', () => {
  const markup = renderToStaticMarkup(<PaintTools />);
  const announced = [...markup.matchAll(/<button[^>]*>/g)].flatMap(([button]) => {
    const tool = /data-tool="([^"]+)"/.exec(button)?.[1];
    const key = /aria-keyshortcuts="([^"]+)"/.exec(button)?.[1];
    return tool && key ? [[key.toLowerCase(), tool]] : [];
  });
  expect(Object.fromEntries(announced)).toEqual(toolShortcuts);
});
