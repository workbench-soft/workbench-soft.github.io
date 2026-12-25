import { startService } from '../apps/paint/test/helpers.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { certificate, secure } from './paint-two-device-tls.mjs';

export const editorPort = 8443;
export const servicePort = 9443;
/** The phone gets its own way in, so its connection can end while the PC stays connected. */
export const phoneServicePort = 9543;
export const editorOrigin = `https://localhost:${editorPort}`;

/** The compiled test editor and an empty version 3 room service, both on this PC. */
export async function startStage() {
  const paint = await startPaintServer();
  const service = await startService({
    httpsOrigins: editorOrigin,
    loopbackOrigins: 'disabled',
    enableV3: true,
    enableV3Generations: true,
  });
  let room = (await service.runtime.ready).origin;
  const tls = await certificate();
  const gate = {};
  const listeners = [];
  for (const [port, upstream, way] of [
    [editorPort, () => paint.url],
    [servicePort, () => room],
    [phoneServicePort, () => room, gate],
  ])
    listeners.push(await secure(tls, port, upstream, way));
  return {
    url: `${editorOrigin}/paint/`,
    phoneNetwork(on) {
      gate.closed = !on;
      if (!on) listeners[2].cut();
    },
    loseNextChange: () => (gate.armed = true),
    async restart() {
      await service.restart();
      room = (await service.runtime.ready).origin;
    },
    async close() {
      for (const listener of listeners) listener.close();
      paint.server.closeAllConnections();
      paint.server.close();
      await service.close();
    },
  };
}
