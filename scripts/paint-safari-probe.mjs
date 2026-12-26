import { launchSafari } from './paint-safari-browser.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
const { server, url } = await startPaintServer();
const browser = await launchSafari(process.argv[2]);
const page = await browser.newPage();
for (const where of ['icon.svg', '']) {
  await page.session.post('/url', { url: new URL(where, url).href });
  for (const [w, often] of [[4, false], [4, true], [300, false], [300, true], [960, false], [960, true]]) {
    const out = await page.call((w, often) => {
      const c = Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas'), { width: w, height: w });
      const x = c.getContext('2d', { willReadFrequently: often });
      const r = {};
      x.fillStyle = '#f00'; x.fillRect(0, 0, w, w);
      try { r.data = [...x.getImageData(1, 1, 1, 1).data]; } catch (e) { r.data = String(e); }
      try { r.url = c.toDataURL().slice(0, 30); } catch (e) { r.url = String(e); }
      const y = x.createImageData(w, w); y.data.fill(9); x.putImageData(y, 0, 0);
      try { r.put = [...x.getImageData(1, 1, 1, 1).data]; } catch (e) { r.put = String(e); }
      return r;
    }, w, often).catch((e) => e.message.slice(0, 200));
    console.log('PROBE', where || 'paint', w, often, JSON.stringify(out));
  }
}
console.log('PROBE gl', JSON.stringify(await page.call(() => { const g = document.createElement('canvas').getContext('webgl'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return { gl: g && g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER), secure: isSecureContext, subtle: !!crypto.subtle, w: innerWidth, h: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent }; }).catch((e) => e.message.slice(0,200))));
await browser.close(); server.close();
