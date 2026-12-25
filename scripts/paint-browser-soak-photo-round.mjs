import { chooseRetouchTool, setRetouchBrush } from './paint-browser-retouch-raster.mjs';
import { pushPhoto } from './paint-browser-soak-photo-liquify.mjs';
import { size } from './paint-browser-soak-photo-source.mjs';

// Skin of the portrait: cheeks, forehead, chin, neck, forearm and hands.
const places = [
  [1120, 1060],
  [1370, 1080],
  [1240, 760],
  [1240, 1300],
  [1230, 1480],
  [800, 2610],
  [1160, 2560],
  [1440, 2620],
];
const clean = [1100, 1000];
const brushes = [
  { tool: 'spotHealing', brush: { size: 24, strength: 100, feather: 50 }, dx: 0, dy: 0 },
  { tool: 'healing', brush: { size: 48, strength: 80, feather: 50 }, dx: 40, dy: 10, sample: true },
  { tool: 'smoothing', brush: { size: 80, strength: 60, feather: 70 }, dx: 70, dy: 20 },
  { tool: 'clone', brush: { size: 40 }, dx: 30, dy: 12, sample: true },
  { tool: 'dodge', brush: { size: 64, strength: 30, feather: 80 }, dx: 60, dy: -20 },
  { tool: 'burn', brush: { size: 64, strength: 30, feather: 80 }, dx: -60, dy: 24 },
  { tool: 'smudge', brush: { size: 40, strength: 50, feather: 50 }, dx: 50, dy: 30 },
];

async function stroke(page, [x, y], { dx, dy }) {
  const box = await page.locator('#image').boundingBox();
  const point = (px, py) => [
    box.x + ((px + 0.5) * box.width) / size.width,
    box.y + ((py + 0.5) * box.height) / size.height,
  ];
  await page.mouse.move(...point(x - dx, y - dy));
  await page.mouse.down();
  if (dx || dy) await page.mouse.move(...point(x + dx, y + dy), { steps: 12 });
  await page.mouse.up();
}

async function sampleFrom(page, [x, y]) {
  const box = await page.locator('#image').boundingBox();
  await page.locator('#sample').click();
  await page.mouse.click(box.x + (x * box.width) / size.width, box.y + (y * box.height) / size.height);
}

/** Paint ignores a press until the code of the retouch tools has loaded. */
export async function loadRetouchTools(page) {
  await chooseRetouchTool(page, brushes[0].tool);
  await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
}

/** Each brush once and Liquify once. onEdit runs after every edit. */
export async function retouchRound(page, round, onEdit) {
  const [x, y] = places[round % places.length];
  const shift = Math.floor(round / places.length) * 14;
  const timings = {};
  for (const [index, entry] of brushes.entries()) {
    await chooseRetouchTool(page, entry.tool);
    await setRetouchBrush(page, entry.brush);
    if (entry.sample) await sampleFrom(page, clean);
    await page.evaluate(() => {
      window.retouchStrokes.reset();
      // The test page lists each draw. Without this the list would count as growth of the editor.
      window.paintWrites.length = 0;
    });
    await stroke(page, [x + shift, y + index * 8], entry);
    timings[entry.tool] = await page.evaluate(() => {
      const { down, move, up, frames } = window.retouchStrokes.read();
      return { down, move, up, frames };
    });
    await onEdit(entry.tool);
  }
  const liquify = await pushPhoto(page, round);
  await onEdit('liquify');
  return { timings, liquify };
}
