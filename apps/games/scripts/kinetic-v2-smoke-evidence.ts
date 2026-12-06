import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Page } from 'playwright';

let step = 'V2 smoke startup';
const captured = new Set<unknown>();
export const v2Step = (description: string) => {
  step = description;
};

export async function v2FailureEvidence(pages: Page[], error: unknown) {
  if (captured.has(error)) return;
  captured.add(error);
  const clients = await Promise.all(
    pages.map(async (page, index) => {
      try {
        const state = await page.locator('body').evaluate(
          () => {
            const ids = [
              'status',
              'mode',
              'count',
              'wire-count',
              'transmission-count',
              'rope-count',
              'weld-count',
              'hose-count',
              'notice',
              'save-status',
              'goal-progress',
              'campaign-progress',
            ];
            return {
              level: (document.getElementById('level') as HTMLSelectElement)?.value,
              selected: (document.getElementById('part-picker') as HTMLSelectElement)?.value,
              saveStatus: document.getElementById('save-status')?.getAttribute('data-status'),
              labels: Object.fromEntries(ids.map((id) => [id, document.getElementById(id)?.textContent])),
            };
          },
          undefined,
          { timeout: 5000 },
        );
        return { client: index === 0 ? 'desktop' : 'mobile', ...state };
      } catch (failure) {
        return { client: index, unavailable: String(failure) };
      }
    }),
  );
  console.error(JSON.stringify({ check: 'kinetic-v2-failure', step, error: String(error), clients }, null, 2));
  if (!pages[0]) return;
  const path =
    process.env.KINETIC_V2_SCREENSHOT ?? join(process.env.KINETIC_SCREENSHOT_DIR ?? tmpdir(), 'kinetic-v2-failure.png');
  try {
    await mkdir(dirname(path), { recursive: true });
    await pages[0].screenshot({ path, timeout: 5000 });
  } catch (failure) {
    console.error('V2 failure screenshot unavailable: ' + String(failure));
  }
}
