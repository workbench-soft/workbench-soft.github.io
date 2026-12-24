// Some WebKit builds overshoot in high-quality smoothing and store color above alpha.
// Neither getImageData nor a PNG can hold such a pixel, so a file cannot repeat it.
export function smoothingKeepsValidPixels(page) {
  return page.evaluate(() => {
    const [width, height] = [120, 100];
    const context = () =>
      Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    const source = context();
    const pixels = new ImageData(width, height);
    // White cannot show the overshoot, since its color and alpha rise together.
    for (let i = 0; i < width * height; i++)
      pixels.data.set([(i * 37) % 256, (i * 53) % 256, (i * 71) % 256, (i * 89) % 256], i * 4);
    source.putImageData(pixels, 0, 0);
    const layer = context();
    layer.translate(60, 50);
    layer.rotate(Math.PI / 12);
    layer.imageSmoothingQuality = 'high';
    layer.drawImage(source.canvas, -60, -50);
    const black = context();
    black.fillRect(0, 0, width, height);
    black.drawImage(layer.canvas, 0, 0);
    const alpha = layer.getImageData(0, 0, width, height).data;
    return black.getImageData(0, 0, width, height).data.every((value, i) => i % 4 === 3 || value <= alpha[i | 3] + 1);
  });
}
