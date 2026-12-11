import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { inlineScriptHashes, scriptPolicy } from './kinetic-script-policy.ts';

const hash = (body: string) => `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`;

describe('Hashed inline script policy', () => {
  it('hashes the exact text of inline scripts and skips external and data scripts', () => {
    const page = [
      '<script>\n  const a = 1;\n</script>',
      '<script type="module">import "/x.js";</script>',
      '<script type="module" src="/games/_astro/a.js"></script>',
      '<script type="application/ld+json">{"@type":"WebSite"}</script>',
    ].join('');
    expect(inlineScriptHashes(page)).toEqual([hash('\n  const a = 1;\n'), hash('import "/x.js";')]);
  });

  it('builds one sorted policy without duplicates across pages', () => {
    const policy = scriptPolicy(['<script>a()</script>', '<script>a()</script><script>b()</script>']);
    expect(
      policy.startsWith("script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com 'sha256-"),
    ).toBe(true);
    expect(policy.split(' ').filter((part) => part.startsWith("'sha256-"))).toEqual(
      [hash('a()'), hash('b()')].toSorted(),
    );
    expect(policy).not.toContain('unsafe-inline');
  });
});
