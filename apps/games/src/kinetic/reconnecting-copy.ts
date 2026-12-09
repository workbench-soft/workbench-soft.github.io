import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: 'RECONNECTING…',
  ru: 'ПЕРЕПОДКЛЮЧЕНИЕ…',
  de: 'NEU VERBINDEN…',
  fr: 'RECONNEXION…',
  es: 'RECONECTANDO…',
  zh: '正在重新连接…',
  ja: '再接続中…',
  ko: '다시 연결 중…',
  nb: 'KOBLER TIL PÅ NYTT …',
} as const;

// Reconnecting differs from offline: the room retries by itself and no action is needed.
export function reconnectingLabel(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  return labels[lang];
}

export function isReconnecting(s: { connected: boolean; membershipDenied?: boolean; retry: number }) {
  return !s.connected && !s.membershipDenied && s.retry > 0 && globalThis.navigator?.onLine !== false;
}
