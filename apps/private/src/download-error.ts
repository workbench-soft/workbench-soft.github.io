import { tags, type Lang } from '../../../src/i18n/locales.ts';
import type { PrivateApp } from './apps.ts';
import type { DownloadFailure } from './download.ts';
import { escape } from './html.ts';
import { downloadText } from './i18n/download.ts';

export function downloadError(app: PrivateApp, lang: Lang, failure: DownloadFailure): string {
  const t = downloadText[lang];
  return `<!doctype html><html lang="${tags[lang]}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${escape(t.title)} · ${escape(app.name)}</title>
<style>body{font:16px/1.6 system-ui;max-width:36rem;margin:10vh auto;padding:1.5rem;color:#1d1d1f;background:#fafafa}
a{color:#1746b4;display:inline-block;padding:.75rem;margin:.25rem .5rem .25rem 0}
a:focus-visible{outline:3px solid currentColor;outline-offset:3px}
@media(prefers-color-scheme:dark){body{color:#eee;background:#151515}a{color:#8ab4ff}}</style></head><body><main>
<h1>${escape(t.title)}</h1><p><strong>${escape(app.name)}</strong></p>
<p>${escape(failure === 'missing-asset' ? t.missing : t.unavailable)}</p>
<nav aria-label="${escape(t.actions)}"><a href="?lang=${lang}">${escape(t.retry)}</a>
<a href="/private/?lang=${lang}">${escape(t.back)}</a></nav></main></body></html>`;
}
