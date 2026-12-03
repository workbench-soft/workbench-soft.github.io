import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Paint compiled dialog startup', () => {
  it('does not import native markup or duplicate bootstrap dialogs in the shared shell', () => {
    const shell = readFileSync(new URL('../pages/paint/editor-shell.astro', import.meta.url), 'utf8');
    expect(shell).not.toContain('readFileSync');
    expect(shell).not.toContain('set:html');
    expect(shell).not.toContain('PaintDialogBootstrap');
    expect(shell).not.toContain('PaintAiBootstrap');
    expect(shell).not.toContain('<dialog');
    expect(shell).not.toContain('data-paint-bootstrap');
  });
});
