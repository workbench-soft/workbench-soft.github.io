const entries = {
  expo: ['expo', 'react-native', 'react-native-web'],
  capacitor: ['@capacitor/android', '@capacitor/core', '@capacitor/ios'],
  tauri: ['tauri', 'tauri-build'],
  astro: ['astro', '@astrojs/react', '@astrojs/sitemap'],
  react: ['react', 'react-dom', 'vite', '@vitejs/plugin-react'],
  next: ['next'],
  rust: ['wasm-bindgen', 'wasm-pack'],
  cloudflare: ['worker', 'worker-build', 'wrangler', '@cloudflare/workers-types'],
  firebase: ['firebase'],
  sqlite: ['expo-sqlite', 'rusqlite'],
  yjs: ['yjs', 'y-indexeddb', 'y-websocket'],
  maplibre: ['@maplibre/maplibre-react-native', 'maplibre-gl'],
  leaflet: ['leaflet', 'react-leaflet', 'supercluster'],
  onnx: ['onnxruntime-web', 'com.microsoft.onnxruntime:onnxruntime-android'],
  whisper: ['@huggingface/transformers', '@mediapipe/tasks-vision'],
  sherpa: ['sherpa-onnx'],
  audio: ['smplr'],
  notation: ['@coderline/alphatab', 'konva', 'react-konva'],
  tests: ['@axe-core/playwright', 'axe-core', 'playwright', 'vitest'],
  quality: ['knip', 'oxfmt', 'oxlint', 'typescript'],
  commerce: ['expo-iap', 'react-native-google-mobile-ads', 'com.android.billingclient:billing'],
  languages: ['expo-localization', 'i18next', 'react-i18next'],
  'local-data': ['idb'],
  design: ['@workbench-soft/web-ui', '@workbench-soft/catalog-web-ui', 'lucide-react', 'lucide-react-native'],
  workmanager: ['androidx.work:work-runtime-ktx'],
  tract: ['tract-onnx'],
  camerax: ['androidx.camera:camera-camera2', 'androidx.camera:camera-core', 'androidx.camera:camera-lifecycle'],
  opencv: ['opencv-python-headless', 'org.opencv:opencv'],
  mlkit: ['com.google.mlkit:barcode-scanning'],
  vlc: ['org.videolan.android:libvlc-all'],
  media3: ['androidx.media3:media3-session', 'androidx.media3:media3-ui'],
  preact: ['preact'],
  'chrome-extensions': ['fflate'],
  vscode: ['@types/vscode', 'esbuild'],
  skia: ['@shopify/react-native-skia', 'astronomy-engine'],
  compose: ['androidx.compose.ui:ui', 'androidx.compose.material3:material3'],
  smbj: ['com.hierynomus:smbj', 'com.rapid7.client:dcerpc'],
} satisfies Record<string, string[]>;

export const technologyLinks = new Map(
  Object.entries(entries).flatMap(([id, packages]) => packages.map((name) => [name, id] as const)),
);

export function technologyHref(name: string): string | undefined {
  const id = technologyLinks.get(name);
  return id ? `#technology-${id}` : undefined;
}
