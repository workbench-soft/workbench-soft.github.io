export async function pixel(page, x, y) {
  return page
    .locator('#image')
    .evaluate((canvas, point) => [...canvas.getContext('2d').getImageData(point.x, point.y, 1, 1).data], { x, y });
}

export async function drag(page, from, to, steps = 8) {
  const box = await page.locator('#stage').boundingBox();
  const size = await page.locator('#image').evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
  const point = (p) => ({ x: box.x + (p.x * box.width) / size.w, y: box.y + (p.y * box.height) / size.h });
  const a = point(from);
  const b = point(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps });
  await page.mouse.up();
}
