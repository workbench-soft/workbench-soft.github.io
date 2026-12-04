import { unstable_dev } from 'wrangler';

const worker = await unstable_dev('worker/index.ts', {
  config: 'wrangler.jsonc',
  ip: '127.0.0.1',
  port: 0,
  inspectorPort: 0,
  local: true,
  inspect: false,
  persist: false,
  assets: 'dist',
  experimental: {
    forceLocal: true,
    disableDevRegistry: true,
    disableExperimentalWarning: true,
    watch: false,
    liveReload: false,
    showInteractiveDevSession: false,
  },
});
console.log(`A11Y_WORKER http://${worker.address}:${worker.port}`);
let closing = false;
const stop = async () => {
  if (closing) return;
  closing = true;
  await worker.stop();
  process.exit(0);
};
process.on('SIGTERM', () => void stop());
process.on('SIGINT', () => void stop());
