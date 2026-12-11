import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The site-wide .btn in global.css sets the background. A page rule that sets only
// the text colour left the Google Play button dark on dark, so the page uses the shared classes.
const shell = readFileSync(new URL('./Shell.astro', import.meta.url), 'utf8');

describe('Sky Altar app card buttons', () => {
  it('uses the shared main button for Google Play', () => {
    expect(shell).toContain('<a class="btn pri" href={appUrl}>');
  });

  it('leaves .btn styling to global.css', () => {
    expect(shell).not.toMatch(/^\s*\.btn[\s.{]/m);
  });
});
