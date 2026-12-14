import { waitForBrowser } from './paint-browser-wait.mjs';

export async function waitRoomPixels(page, expected, { changed = false } = {}) {
  return waitForBrowser(
    page,
    async ({ expected, changed }) => {
      const canvas = document.querySelector('#image');
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', pixels));
      const digest = Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
      return (changed ? digest !== expected : digest === expected) && digest;
    },
    { expected, changed },
    { label: changed ? 'Rendered peer pixels changed' : 'Exact rendered peer pixels' },
  );
}
