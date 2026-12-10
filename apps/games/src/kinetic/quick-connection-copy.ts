import { defineCopy } from './i18n/define.ts';

export const quickConnectionCopy = defineCopy(
  'library.quick-connection',
  { connect: 'Connect', cancel: 'Cancel', connectLabel: 'Connect parts', cancelLabel: 'Cancel connection mode' },
  {
    ru: {
      connect: 'Связать',
      cancel: 'Отмена',
      connectLabel: 'Соединить детали',
      cancelLabel: 'Выйти из режима соединения',
    },
    de: {
      connect: 'Verbinden',
      cancel: 'Abbruch',
      connectLabel: 'Bauteile verbinden',
      cancelLabel: 'Verbindungsmodus verlassen',
    },
    fr: {
      connect: 'Relier',
      cancel: 'Annuler',
      connectLabel: 'Relier les pièces',
      cancelLabel: 'Quitter le mode de connexion',
    },
    es: {
      connect: 'Conectar',
      cancel: 'Cancelar',
      connectLabel: 'Conectar piezas',
      cancelLabel: 'Salir del modo de conexión',
    },
    zh: { connect: '连接', cancel: '取消', connectLabel: '连接零件', cancelLabel: '退出连接模式' },
    ja: { connect: '接続', cancel: '取消', connectLabel: '部品を接続', cancelLabel: '接続モードを終了' },
    ko: { connect: '연결', cancel: '취소', connectLabel: '부품 연결', cancelLabel: '연결 모드 종료' },
    nb: {
      connect: 'Koble',
      cancel: 'Avbryt',
      connectLabel: 'Koble sammen deler',
      cancelLabel: 'Avslutt tilkoblingsmodus',
    },
  },
);
