import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { arrangeRoomSmoke } from './kinetic-arrange-room-smoke.ts';
import { arrangeLocalSmoke } from './kinetic-arrange-local-smoke.ts';

export async function arrangeSmoke(source: Page) {
  if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
  await arrangeRoomSmoke(source);
  await arrangeLocalSmoke(source);
  console.log(
    'Kinetic arrangement passed: atomic align/distribute/rotation, exact links/history/replay, native handle cancellation, touch/keyboard/numeric controls, responsive WCAG 2.2 AA checks and local revision recovery.',
  );
}
