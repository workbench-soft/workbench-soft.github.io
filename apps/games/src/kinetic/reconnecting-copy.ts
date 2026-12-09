import { defineCopy } from './i18n/define.ts';

const reconnectingCopy = defineCopy(
  'reconnecting',
  { label: 'RECONNECTING…' },
  {
    ru: { label: 'ПЕРЕПОДКЛЮЧЕНИЕ…' },
    de: { label: 'NEU VERBINDEN…' },
    fr: { label: 'RECONNEXION…' },
    es: { label: 'RECONECTANDO…' },
    zh: { label: '正在重新连接…' },
    ja: { label: '再接続中…' },
    ko: { label: '다시 연결 중…' },
    nb: { label: 'KOBLER TIL PÅ NYTT …' },
  },
);

// Reconnecting differs from offline: the room retries by itself and no action is needed.
export function reconnectingLabel(locale?: string) {
  return reconnectingCopy(locale).label;
}

export function isReconnecting(s: { connected: boolean; membershipDenied?: boolean; retry: number }) {
  return !s.connected && !s.membershipDenied && s.retry > 0 && globalThis.navigator?.onLine !== false;
}
