import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';

export async function captureAudioKeyboardFailure(page: Page, target: string, trace: readonly string[]): Promise<void> {
  try {
    const state = await page.evaluate((id) => {
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- Serialized into the browser with this callback.
      const identify = (node: Element | null) =>
        node && {
          tag: node.tagName.toLowerCase(),
          id: node.id.slice(0, 160),
          role: node.getAttribute('role')?.slice(0, 160),
          type: node.getAttribute('type')?.slice(0, 160),
          classes: node.getAttribute('class')?.slice(0, 160),
        };
      const inspect = (node: Element | null) => {
        if (!node) return null;
        const box = node.getBoundingClientRect();
        const css = getComputedStyle(node);
        return {
          identity: identify(node),
          bounds: box.toJSON(),
          visible: box.width > 0 && box.height > 0 && css.display !== 'none' && css.visibility === 'visible',
          styles: { display: css.display, visibility: css.visibility, opacity: css.opacity },
          centerHit: identify(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
        };
      };
      const layout = document.querySelector<HTMLElement>('.studio-layout');
      const viewport = window.visualViewport;
      return {
        activeElement: identify(document.activeElement),
        activePanel: document.activeElement?.closest('.editor-panel, #panel-controls')?.id.slice(0, 160) ?? null,
        viewport: { width: innerWidth, height: innerHeight, devicePixelRatio, scrollX, scrollY },
        visualViewport: viewport && {
          width: viewport.width,
          height: viewport.height,
          offsetLeft: viewport.offsetLeft,
          offsetTop: viewport.offsetTop,
          scale: viewport.scale,
        },
        layout: {
          ...inspect(layout),
          dataLayout: layout?.dataset.layout?.slice(0, 160),
          openPanel: layout?.dataset.openPanel?.slice(0, 160),
          inlineStyle: layout?.getAttribute('style')?.slice(0, 1024),
        },
        panelControls: inspect(document.getElementById('panel-controls')),
        target: inspect(document.getElementById(id)),
      };
    }, target);
    const report = {
      check: 'kinetic-audio-keyboard-failure',
      targetId: target.slice(0, 160),
      trace: trace.slice(-40).map((entry) => entry.slice(0, 160)),
      ...state,
    };
    console.log(JSON.stringify(report));
    const folder = process.env.KINETIC_AUDIO_SCREENSHOTS ?? process.env.KINETIC_SCREENSHOT_DIR;
    if (!folder) return;
    await mkdir(folder, { recursive: true });
    const file = join(folder, 'kinetic-audio-keyboard-failure-' + target.replace(/[^a-z0-9_-]/gi, '_').slice(0, 60));
    await Promise.allSettled([
      writeFile(file + '.json', JSON.stringify(report, null, 2) + '\n'),
      page.screenshot({ path: file + '.png', timeout: 5000, caret: 'initial' }),
    ]);
  } catch {
    // Diagnostics must never replace the original keyboard assertion failure.
  }
}
