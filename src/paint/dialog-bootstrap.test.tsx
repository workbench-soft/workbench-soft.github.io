import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PaintDialogBootstrap } from './ui/PaintDialogBootstrap';

describe('Paint dialog bootstrap', () => {
  it('renders every engine-facing native dialog ID exactly once', () => {
    const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
    const native = html.slice(html.indexOf('<dialog id="recoveryPanel"'));
    const actual = renderToStaticMarkup(<PaintDialogBootstrap />);
    const ids = [...native.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    const rendered = [...actual.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(rendered.sort()).toEqual(ids.sort());
    expect([...actual.matchAll(/data-scale="([^"]+)"/g)].map((match) => match[1])).toEqual(['0.5', '1', '2']);
    expect(actual).toContain('data-paint-bootstrap=""');
  });

  it('does not import the legacy HTML in the shared Astro shell', () => {
    const shell = readFileSync(new URL('../pages/paint/editor-shell.astro', import.meta.url), 'utf8');
    expect(shell).not.toContain('readFileSync');
    expect(shell).not.toContain('set:html');
    expect(shell).toContain('<PaintDialogBootstrap />');
  });
});
