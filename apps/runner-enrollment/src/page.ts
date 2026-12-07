export function escape(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  );
}
const styles = `
:root{color-scheme:dark;font-family:system-ui,sans-serif;background:#10171b;color:#f1f5f2}
body{margin:0;padding:clamp(24px,6vw,80px) 20px;line-height:1.6}
main{max-width:620px;margin:auto}header{color:#a9dcbf;letter-spacing:.12em;font-size:.8rem;font-weight:700}
h1{font-size:clamp(2rem,5vw,3rem);line-height:1.15;letter-spacing:-.04em}
p,li{color:#c8d5d0}.machine{padding:20px 24px;border:1px solid #53665c;border-radius:16px;background:#1a2822}
dl{display:grid;grid-template-columns:90px 1fr;gap:8px;margin:0}dd{margin:0;overflow-wrap:anywhere}
dt{color:#b3c9bc}strong{color:#fff}.notice{border-left:3px solid #e8be7a;padding-left:16px}
label{display:flex;align-items:flex-start;gap:12px;margin:24px 0}input{width:20px;height:20px;flex-shrink:0;margin-top:4px}
button{font:inherit;font-weight:700;border:0;border-radius:10px;padding:14px 22px;background:#b0e5bf;color:#102317;cursor:pointer}
button:hover{background:#c7f3d3}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:4px}
a{color:#b0e5bf}footer{margin-top:40px;font-size:.875rem;color:#a8bdb0}code{overflow-wrap:anywhere}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}`;
export function page(title: string, body: string, status = 200, extra?: HeadersInit) {
  const nonce = crypto.randomUUID();
  const headers = new Headers(extra);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set(
    'Content-Security-Policy',
    `default-src 'none'; style-src 'nonce-${nonce}'; base-uri 'none'; ` +
      `frame-ancestors 'none'; form-action 'self' https://github.com`,
  );
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · Workbench Soft</title>
<style nonce="${nonce}">${styles}</style></head><body><main><header>WORKBENCH SOFT / RUNNERS</header>
<h1>${escape(title)}</h1>${body}<footer>Your password stays with GitHub. Workbench checks your active organization membership.</footer>
</main></body></html>`,
    { status, headers },
  );
}
