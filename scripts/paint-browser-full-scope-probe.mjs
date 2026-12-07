// A controlled test capability deliberately ignores abort when completing, to
// prove the React panel itself cannot publish a late result.
export async function installFullScopeProbe(page) {
  await page.evaluate(async () => {
    const { getPaintPort } = await import('/paint/modules/paint-port-registry.js');
    const port = getPaintPort(document, 'color-correction');
    if (!port) throw new Error('Color correction port unavailable.');
    const requests = [];
    window.paintFullScopeProbe = {
      requests,
      resolve(index) {
        const bins = (size, index) => {
          const data = new Float64Array(size);
          data[index] = 1;
          return data;
        };
        const histogram = () => bins(256, 255);
        const wave = () => bins(128 * 256, 255);
        requests[index].resolve({
          histograms: { red: histogram(), green: histogram(), blue: histogram(), luma: histogram() },
          waveform: wave(),
          parade: { red: wave(), green: wave(), blue: wave() },
          vectorscope: bins(128 * 128, 64 * 128 + 64),
          coveredPixels: 1,
          clipping: { black: 0, white: 1, channelLow: 0, channelHigh: 1 },
        });
      },
      reject(index) {
        requests[index].reject(new Error('Controlled read failure'));
      },
    };
    const open = port.open.bind(port);
    port.open = async (...args) => {
      const result = await open(...args);
      if (result.ok) {
        result.session.fullScope = {
          width: 4000,
          height: 2000,
          measure(view, signal) {
            return new Promise((resolve, reject) => requests.push({ view, signal, resolve, reject }));
          },
        };
      }
      return result;
    };
  });
}
