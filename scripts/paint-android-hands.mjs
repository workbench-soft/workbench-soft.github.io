import { spawn } from 'node:child_process';
import { shell } from './paint-android-tab.mjs';

/**
 * Counts real fingers on the glass during the check. The strokes of the check skip the touch sensor,
 * so each count is a hand that can spoil a stroke. It keeps the number only, not the place.
 */
export async function watchHands() {
  const list = await shell('getevent', '-pl');
  const parts = list.split(/^add device \d+: /m).slice(1);
  const sensor = parts.find((part) => part.includes('ABS_MT_TRACKING_ID') && !/uinput|virtual/i.test(part));
  if (!sensor) return { count: () => 0, stop() {} };
  let touches = 0;
  const device = sensor.split(/\s/, 1)[0];
  const watch = spawn(process.env.PAINT_ADB ?? 'adb', ['shell', 'getevent', '-l', device]);
  watch.stdout.on('data', (data) => {
    touches += String(data).match(/BTN_TOUCH\s+DOWN/g)?.length ?? 0;
  });
  return { count: () => touches, stop: () => watch.kill() };
}
