import { defineCopy } from './i18n/define.ts';

/** LOAD4: the mission data file did not arrive; the free workshop keeps working. */
export const missionDataCopy = defineCopy(
  'kinetic.mission.data',
  { failed: 'Missions could not load. Check your connection; Kinetic tries again.' },
  {
    ru: { failed: 'Не удалось загрузить миссии. Проверьте соединение: Kinetic попробует снова.' },
    de: { failed: 'Missionen konnten nicht geladen werden. Prüfe deine Verbindung; Kinetic versucht es erneut.' },
    fr: { failed: 'Impossible de charger les missions. Vérifiez votre connexion ; Kinetic réessaie.' },
    es: { failed: 'No se pudieron cargar las misiones. Comprueba la conexión; Kinetic lo volverá a intentar.' },
    zh: { failed: '无法加载任务。请检查网络连接，Kinetic 会自动重试。' },
    ja: { failed: 'ミッションを読み込めませんでした。接続を確認してください。Kinetic が再試行します。' },
    ko: { failed: '미션을 불러오지 못했습니다. 연결을 확인하세요. Kinetic이 다시 시도합니다.' },
    nb: { failed: 'Oppdragene kunne ikke lastes inn. Sjekk tilkoblingen; Kinetic prøver igjen.' },
  },
);
