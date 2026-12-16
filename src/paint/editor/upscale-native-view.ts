import { createCorrectionLoader } from '../engine/color-correction-loader.js';
import { upscale } from './state-upscale.js';

type NativeView = typeof import('../engine/upscale-native-view.js');
let nativeView: NativeView | undefined;
let attempt = 0;
const loader = createCorrectionLoader(async () => {
  const url = new URL('./modules/upscale-native-view.js', import.meta.url);
  if (attempt++) url.searchParams.set('retry', String(attempt));
  nativeView = (await import(url.href)) as NativeView;
  return nativeView;
});

function usesNativeUpscale() {
  return upscale.nativeUpscaleDialog && !upscale.upscaleDialog.isReactOwned();
}

export function withNativeUpscaleView(render: (view: NativeView) => void) {
  if (!usesNativeUpscale()) return;
  if (nativeView) {
    render(nativeView);
    return;
  }
  void loader.load().then((view) => {
    if (usesNativeUpscale()) render(view);
  }, console.error);
}
