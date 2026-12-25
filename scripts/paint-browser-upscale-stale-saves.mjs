// Two results are replaced while their PNG is still being written.
export async function verifyStaleUpscaleSaves(page, downloads) {
  const start = downloads.length;
  const waiting = (count) =>
    page.waitForFunction((expected) => window.paintUpscaleFixture.pending.length === expected, count);
  await page.evaluate(() => {
    const fixture = window.paintUpscaleFixture;
    fixture.hold();
    void fixture.upscale.actions.save();
    void fixture.upscale.actions.save();
  });
  await waiting(1);
  const pending = await page.evaluate(() => window.paintUpscaleFixture.pending.length);
  await page.locator('#upscaleClose').click();
  await page.locator('#upscale').click();
  await page.evaluate(() => {
    const fixture = window.paintUpscaleFixture;
    fixture.complete();
    fixture.hold();
    void fixture.upscale.actions.save();
  });
  await waiting(2);
  await page.evaluate(() => window.paintUpscaleFixture.release(0, false));
  await page.evaluate(() => {
    const fixture = window.paintUpscaleFixture;
    fixture.complete();
    fixture.release(1, true);
  });
  return { pending, downloads: downloads.length - start, status: await page.locator('#upscaleStatus').textContent() };
}
