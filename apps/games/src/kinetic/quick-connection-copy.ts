import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: ['Connect', 'Cancel', 'Connect parts', 'Cancel connection mode'],
  ru: ['Связать', 'Отмена', 'Соединить детали', 'Выйти из режима соединения'],
  de: ['Verbinden', 'Abbruch', 'Bauteile verbinden', 'Verbindungsmodus verlassen'],
  fr: ['Relier', 'Annuler', 'Relier les pièces', 'Quitter le mode de connexion'],
  es: ['Conectar', 'Cancelar', 'Conectar piezas', 'Salir del modo de conexión'],
  zh: ['连接', '取消', '连接零件', '退出连接模式'],
  ja: ['接続', '取消', '部品を接続', '接続モードを終了'],
  ko: ['연결', '취소', '부품 연결', '연결 모드 종료'],
  nb: ['Koble', 'Avbryt', 'Koble sammen deler', 'Avslutt tilkoblingsmodus'],
} as const;

export function quickConnectionCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const [connect, cancel, connectLabel, cancelLabel] = labels[lang];
  return { lang, connect, cancel, connectLabel, cancelLabel };
}
