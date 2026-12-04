export async function prepareProjectRasterBenchmark(page) {
  return page.evaluate(async () => {
    window.paintRasterModules = {
      admission: await import('/paint/modules/project-raster-admission.js'),
      project: await import('/paint/modules/project-decode.js'),
      history: await import('/paint/modules/project-history-loader.js'),
      transforms: await import('/paint/modules/raster-transform-source.js'),
    };
    const make = async (width, height, noise) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (noise) {
        const image = context.createImageData(width, height);
        const words = new Uint32Array(image.data.buffer);
        let state = 0x12345678;
        for (let i = 0; i < words.length; i++) {
          state ^= state << 13;
          state ^= state >>> 17;
          state ^= state << 5;
          words[i] = state;
        }
        context.putImageData(image, 0, 0);
      } else {
        const gradient = context.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, '#a4c8ef');
        gradient.addColorStop(1, '#362c72');
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);
        context.fillStyle = '#fff';
        context.font = '32px sans-serif';
        context.fillText('Paint project PNG admission', 40, 80);
      }
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const url = canvas.toDataURL('image/png');
      canvas.width = canvas.height = 1;
      return { width, height, blob, url };
    };
    window.paintRasterFixtures = { typical: await make(960, 600, false), large: await make(4000, 2000, true) };
    return Object.fromEntries(
      Object.entries(window.paintRasterFixtures).map(([name, image]) => [
        name,
        {
          width: image.width,
          height: image.height,
          encodedBytes: image.blob.size,
          dataUrlCharacters: image.url.length,
        },
      ]),
    );
  });
}
