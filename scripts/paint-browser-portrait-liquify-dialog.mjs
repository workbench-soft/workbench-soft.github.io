/**
 * Opens Liquify and waits until its photo lies still.
 * The settings mount after the canvas and take a part of its width. The photo then moves to the
 * middle of the rest, so a place measured before that can miss the photo.
 */
export async function openLiquifyDialog(page) {
  await page.locator('#liquify').click();
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  const canvas = dialog.getByRole('application', { name: 'Image to reshape' }).locator('canvas').first();
  await canvas.waitFor();
  await dialog.getByRole('slider', { name: 'Brush size' }).waitFor();
  await canvas.evaluate(async (photo) => {
    const middle = ({ x, width }) => x + width / 2;
    const centered = () =>
      Math.abs(middle(photo.getBoundingClientRect()) - middle(photo.parentElement.getBoundingClientRect())) < 1;
    const end = performance.now() + 10_000;
    while (!centered()) {
      if (performance.now() > end) throw new Error('The photo is not in the middle of the Liquify view.');
      await new Promise(requestAnimationFrame);
    }
  });
  return { dialog, canvas };
}
