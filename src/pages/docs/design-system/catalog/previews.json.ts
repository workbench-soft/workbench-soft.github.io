import type { APIRoute } from 'astro';
import { previewIndex } from '../../../../data/design-system/preview/discovery';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(previewIndex, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
