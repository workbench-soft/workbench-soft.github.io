import { defineCopy } from '../../kinetic/i18n/define.ts';

export const lazyContentCopy = defineCopy(
  'kinetic.lazy.content',
  {
    loading: 'Loading…',
    failed: 'This window could not load. Check your connection and try again.',
    retry: 'Try again',
    close: 'Close',
  },
  {
    ru: {
      loading: 'Загрузка…',
      failed: 'Не удалось загрузить это окно. Проверьте соединение и попробуйте снова.',
      retry: 'Попробовать снова',
      close: 'Закрыть',
    },
    de: {
      loading: 'Wird geladen…',
      failed: 'Dieses Fenster konnte nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.',
      retry: 'Erneut versuchen',
      close: 'Schließen',
    },
    fr: {
      loading: 'Chargement…',
      failed: 'Impossible de charger cette fenêtre. Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      close: 'Fermer',
    },
    es: {
      loading: 'Cargando…',
      failed: 'No se pudo cargar esta ventana. Comprueba la conexión e inténtalo de nuevo.',
      retry: 'Reintentar',
      close: 'Cerrar',
    },
    zh: { loading: '正在加载…', failed: '无法加载此窗口。请检查网络连接后重试。', retry: '重试', close: '关闭' },
    ja: {
      loading: '読み込んでいます…',
      failed: 'このウィンドウを読み込めませんでした。接続を確認して、もう一度お試しください。',
      retry: 'もう一度試す',
      close: '閉じる',
    },
    ko: {
      loading: '불러오는 중…',
      failed: '이 창을 불러오지 못했습니다. 연결을 확인하고 다시 시도하세요.',
      retry: '다시 시도',
      close: '닫기',
    },
    nb: {
      loading: 'Laster inn…',
      failed: 'Dette vinduet kunne ikke lastes inn. Sjekk tilkoblingen og prøv igjen.',
      retry: 'Prøv igjen',
      close: 'Lukk',
    },
  },
);
