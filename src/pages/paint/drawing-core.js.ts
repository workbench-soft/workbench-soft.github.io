import source from '@workbench-soft/drawing-core?raw';

export const prerender = true;

// The static editor loads the same versioned package as Farnear without a CDN.
export function GET(): Response {
  return new Response(source, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
