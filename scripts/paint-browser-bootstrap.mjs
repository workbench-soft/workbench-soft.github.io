export async function bootstrapPaintPage(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  const networkErrors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('requestfailed', (request) => networkErrors.push(request.url() + ': ' + request.failure()?.errorText));
  page.on('response', (response) => {
    if (response.status() >= 400) networkErrors.push(response.status() + ' ' + response.url());
  });
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.drawImage;
    window.paintWrites = [];
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      if (this.canvas.id === 'image' && args.length === 9) window.paintWrites.push(args[7] * args[8]);
      return original.apply(this, args);
    };
  });
  await page.goto(url);
  await page
    .waitForFunction(() => document.querySelector('#layerList .layer-row'), undefined, { timeout: 10000 })
    .catch((error) => {
      throw new Error('Paint initialization failed: ' + [...errors, ...networkErrors].join('; '), { cause: error });
    });
  return { page, errors };
}
