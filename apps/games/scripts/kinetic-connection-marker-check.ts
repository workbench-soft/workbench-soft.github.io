import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { groupPoint } from './kinetic-group-support.ts';

type Point = { x: number; y: number };

function countMarkerPixels(node: Element, position: Point) {
  const canvas = node as HTMLCanvasElement;
  const rect = canvas.getBoundingClientRect();
  const scale = canvas.width / rect.width;
  const radius = Math.ceil(12 * scale);
  const x = Math.round((position.x - rect.left) * scale);
  const y = Math.round((position.y - rect.top) * scale);
  const pixels = canvas.getContext('2d')!.getImageData(x - radius, y - radius, 2 * radius, 2 * radius).data;
  let count = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] === 169 && pixels[i + 1] === 243 && pixels[i + 2] === 186 && pixels[i + 3] === 255) count++;
  }
  return count;
}

// Read the public canvas pixels; the test never writes editor or canvas state.
export async function markerPixels(page: Page, part: Point, fitted?: Part[]) {
  const point = await groupPoint(page, part, false, fitted);
  return page.locator('#board').evaluate(countMarkerPixels, point);
}
