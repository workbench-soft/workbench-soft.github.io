import { describe, expect, it } from 'vitest';
import { staticHeaders } from './kinetic-static-headers.ts';

const STATIC_HEADERS = staticHeaders("script-src 'self'");

function rules(path: string) {
  const block = STATIC_HEADERS.split('\n\n').find((entry) => entry.startsWith(path + '\n'));
  return (
    block
      ?.split('\n')
      .slice(1)
      .map((line) => line.trim()) ?? []
  );
}

describe('Static security headers', () => {
  it('keeps every page out of foreign frames and blocks plugin content', () => {
    const all = rules('/*');
    expect(all).toContain('X-Frame-Options: SAMEORIGIN');
    expect(all).toContain(
      "Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'; script-src 'self'",
    );
    expect(all).toContain('X-Content-Type-Options: nosniff');
  });

  it('hides profile and shared pages from referrers and keeps hashed assets immutable', () => {
    expect(rules('/games/kinetic-profile/')).toContain('Referrer-Policy: no-referrer');
    expect(rules('/games/kinetic-shared/')).toContain('Referrer-Policy: no-referrer');
    expect(rules('/games/_astro/*')).toContain('Cache-Control: public, max-age=31536000, immutable');
  });
});
