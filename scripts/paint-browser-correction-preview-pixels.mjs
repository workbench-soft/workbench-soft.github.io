export const original = [140, 130, 120, 255];
const canvasSelector = 'canvas[aria-label="Layer preview: Before / After"]';

export function corrected(ev) {
  return [
    ...original.slice(0, 3).map((byte) => {
      const srgb = byte / 255;
      const linear = Math.min(1, ((srgb + 0.055) / 1.055) ** 2.4 * 2 ** ev);
      return Math.round(255 * (1.055 * linear ** (1 / 2.4) - 0.055));
    }),
    255,
  ];
}

export function waitPixel(page, expected, x = 50) {
  return page.waitForFunction(
    ({ selector, x, expected }) => {
      const canvas = document.querySelector(selector);
      if (!canvas || canvas.getAttribute('aria-busy') !== 'false') return false;
      return Array.from(canvas.getContext('2d').getImageData(x, 30, 1, 1).data).every(
        (value, index) => value === expected[index],
      );
    },
    { selector: canvasSelector, x, expected },
  );
}
