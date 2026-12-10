import { defineCopy } from '../../kinetic/i18n/define.ts';

/** Undo and redo buttons and the edit history heading. */
export const historyCopy = defineCopy(
  'history.buttons',
  { label: 'Edit history', undo: 'Undo', redo: 'Redo', heading: 'Your edit history' },
  {
    ru: { label: 'История правок', undo: 'Отменить', redo: 'Повторить', heading: 'Ваша история правок' },
    de: { label: 'Bearbeitungsverlauf', undo: 'Rückgängig', redo: 'Wiederholen', heading: 'Dein Bearbeitungsverlauf' },
    fr: { label: 'Historique des modifications', undo: 'Annuler', redo: 'Rétablir', heading: 'Ton historique' },
    es: { label: 'Historial de cambios', undo: 'Deshacer', redo: 'Rehacer', heading: 'Tu historial de cambios' },
    zh: { label: '编辑历史', undo: '撤销', redo: '重做', heading: '你的编辑历史' },
    ja: { label: '編集履歴', undo: '元に戻す', redo: 'やり直す', heading: 'あなたの編集履歴' },
    ko: { label: '편집 기록', undo: '실행 취소', redo: '다시 실행', heading: '내 편집 기록' },
    nb: { label: 'Redigeringslogg', undo: 'Angre', redo: 'Gjør om', heading: 'Din redigeringslogg' },
  },
);
