import { installDrawArea } from './paint-browser-draw-area.mjs';

// Record the time from pointer delivery to the end of compositing, and the area each composite can repaint.
export async function installInputProbe(page) {
  await page.evaluate(installDrawArea);
  await page.evaluate(() => {
    const canvas = document.getElementById('image');
    const context = canvas.getContext('2d');
    const restore = context.restore.bind(context);
    const draw = context.drawImage.bind(context);
    const pending = [];
    const samples = [];
    const areas = [];
    let dirtyArea = 0;
    window.paintInputProbe = { samples, areas };
    document.getElementById('stage').addEventListener(
      'pointermove',
      (event) => {
        if (event.buttons & 1) pending.push(performance.now());
      },
      true,
    );
    context.drawImage = (...args) => {
      if (pending.length) dirtyArea = Math.max(dirtyArea, window.paintDrawArea(context, args));
      return draw(...args);
    };
    context.restore = () => {
      restore();
      if (!pending.length || !dirtyArea) return;
      const now = performance.now();
      for (const start of pending.splice(0)) samples.push(now - start);
      areas.push(dirtyArea);
      dirtyArea = 0;
    };
  });
}
