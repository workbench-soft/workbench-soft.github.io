import { defineCopy } from './i18n/define.ts';

export const startupCopy = defineCopy(
  'kinetic.startup',
  {
    loading: 'Starting Kinetic…',
    failed: 'Kinetic could not finish loading. Reload to try again.',
    reload: 'Reload',
  },
  {
    ru: {
      loading: 'Запускаем Kinetic…',
      failed: 'Не удалось загрузить Kinetic. Перезагрузите страницу.',
      reload: 'Перезагрузить',
    },
    de: {
      loading: 'Kinetic wird gestartet…',
      failed: 'Kinetic konnte nicht geladen werden. Lade die Seite neu.',
      reload: 'Neu laden',
    },
    fr: {
      loading: 'Démarrage de Kinetic…',
      failed: 'Kinetic n’a pas pu se charger. Rechargez la page.',
      reload: 'Recharger',
    },
    es: { loading: 'Iniciando Kinetic…', failed: 'No se pudo cargar Kinetic. Recarga la página.', reload: 'Recargar' },
    zh: { loading: '正在启动 Kinetic…', failed: 'Kinetic 加载未完成。请重新加载页面。', reload: '重新加载' },
    ja: {
      loading: 'Kinetic を起動しています…',
      failed: 'Kinetic を読み込めませんでした。ページを再読み込みしてください。',
      reload: '再読み込み',
    },
    ko: {
      loading: 'Kinetic 시작 중…',
      failed: 'Kinetic을 불러오지 못했습니다. 페이지를 새로고침하세요.',
      reload: '새로고침',
    },
    nb: {
      loading: 'Starter Kinetic…',
      failed: 'Kinetic kunne ikke lastes inn. Last inn siden på nytt.',
      reload: 'Last inn på nytt',
    },
  },
);
