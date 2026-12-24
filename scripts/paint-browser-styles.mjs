import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// A fixture page loads what the published editor loads: the shared controls, then Paint's own styles.
export async function addPaintStyles(page, build) {
  const shared = await build({
    entryPoints: [fileURLToPath(import.meta.resolve('@workbench-soft/web-ui/styles.css'))],
    bundle: true,
    write: false,
  });
  const paint = await readFile(new URL('../public/paint/styles/paint.css', import.meta.url), 'utf8');
  await page.addStyleTag({ content: shared.outputFiles[0].text });
  await page.addStyleTag({ content: paint });
}
