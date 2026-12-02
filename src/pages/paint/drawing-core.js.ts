import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

export const prerender = true;

const require = createRequire(import.meta.url);

// The static editor loads the same versioned package as Farnear without a CDN.
export function GET(): Response {
  const source = readFileSync(require.resolve('@workbench-soft/drawing-core'), 'utf8');
  return new Response(source, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
