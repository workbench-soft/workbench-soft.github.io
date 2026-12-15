import { createCorrectionLoader } from '../engine/color-correction-loader.js';

type Raster = typeof import('../engine/liquify-raster-session.js');
type Transaction = typeof import('../engine/liquify-layer-transaction.js');

export function createLiquifyRuntimeLoader(importer: (url: URL) => Promise<unknown> = (url) => import(url.href)) {
  let attempt = 0;
  return createCorrectionLoader(async () => {
    const retry = attempt++;
    function url(name: string) {
      // The compiled editor and generated modules are same-origin siblings.
      const value = new URL('./modules/' + name + '.js', import.meta.url);
      if (retry) value.searchParams.set('retry', String(retry));
      return value;
    }
    const [raster, transaction] = await Promise.all([
      importer(url('liquify-raster-session')) as Promise<Raster>,
      importer(url('liquify-layer-transaction')) as Promise<Transaction>,
    ]);
    if (
      typeof raster.createLiquifyRasterSession !== 'function' ||
      typeof transaction.createLiquifyLayerTransaction !== 'function'
    ) {
      throw new Error('Liquify runtime is unavailable.');
    }
    return {
      createLiquifyRasterSession: raster.createLiquifyRasterSession,
      createLiquifyLayerTransaction: transaction.createLiquifyLayerTransaction,
    };
  });
}

export const loadLiquifyRuntime = createLiquifyRuntimeLoader().load;
