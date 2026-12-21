import type { APIRoute } from 'astro';
import { previewIndex } from '../../../../data/design-system/preview/discovery';

export const GET: APIRoute = () => {
  const lines = [
    '# Design catalog interactive previews',
    '',
    `Package: \`${previewIndex.package.name}@${previewIndex.package.version}\``,
    `Source revision: \`${previewIndex.sourceRevision}\``,
    '',
    ...previewIndex.previews.map(({ name, href, variants }) => `- [${name}](${href}) (${variants.join(', ')})`),
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
