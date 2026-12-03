import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PaintDialogBootstrap } from './ui/PaintDialogBootstrap';

describe('Paint dialog bootstrap', () => {
  it('renders remaining engine-facing native dialog IDs exactly once, without Export and Recent', () => {
    const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
    const native = html.slice(html.indexOf('<dialog id="aiDialog"'));
    const actual = renderToStaticMarkup(<PaintDialogBootstrap />);
    const ids = [...native.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    const rendered = [...actual.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(rendered.sort()).toEqual(ids.filter((id) => !id.startsWith('export')).sort());
    expect(actual).not.toContain('id="exportDialog"');
    expect(actual).not.toContain('id="recoveryPanel"');
    expect(actual).not.toContain('id="recoveryEnabled"');
    expect([...actual.matchAll(/data-scale="([^"]+)"/g)].map((match) => match[1])).toEqual([]);
    expect(actual).toContain('data-paint-bootstrap=""');
  });

  it('does not import the legacy HTML in the shared Astro shell', () => {
    const shell = readFileSync(new URL('../pages/paint/editor-shell.astro', import.meta.url), 'utf8');
    expect(shell).not.toContain('readFileSync');
    expect(shell).not.toContain('set:html');
    expect(shell).toContain('<PaintDialogBootstrap />');
  });
});
