import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { toolShortcuts } from '../engine/tool-presentation';
import { PaintTools } from './ToolPaletteContent';

describe('Paint tool palette', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<PaintTools />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('announces each tool shortcut on its palette button', () => {
    const announced = [...html.matchAll(/<button[^>]*>/g)].flatMap(([button]) => {
      const tool = /data-tool="([^"]+)"/.exec(button)?.[1];
      const key = /aria-keyshortcuts="([^"]+)"/.exec(button)?.[1];
      return tool && key ? [[key.toLowerCase(), tool]] : [];
    });
    expect(Object.fromEntries(announced)).toEqual(toolShortcuts);
  });
});
