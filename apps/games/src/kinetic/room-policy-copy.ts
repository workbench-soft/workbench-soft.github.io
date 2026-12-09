import { libraryEntryCopy } from './library-entry-copy.ts';

// [title, run, reset, mission, editors, owner, failed]
const labels = {
  en: [
    'Room rules',
    'Run controls',
    'Design reset',
    'Mission change',
    'All editors',
    'Owner only',
    'Room rules not saved. Try again.',
  ],
  ru: [
    'Правила комнаты',
    'Запуск',
    'Сброс чертежа',
    'Смена миссии',
    'Все редакторы',
    'Только владелец',
    'Правила комнаты не сохранены. Попробуйте ещё раз.',
  ],
  de: [
    'Raumregeln',
    'Starten',
    'Entwurf zurücksetzen',
    'Mission wechseln',
    'Alle Bearbeitenden',
    'Nur Besitzer',
    'Raumregeln nicht gespeichert. Bitte erneut versuchen.',
  ],
  fr: [
    'Règles de la salle',
    'Lancement',
    'Réinitialiser le plan',
    'Changer de mission',
    'Tous les éditeurs',
    'Propriétaire seul',
    'Règles de la salle non enregistrées. Réessaie.',
  ],
  es: [
    'Reglas de la sala',
    'Puesta en marcha',
    'Reiniciar el diseño',
    'Cambiar de misión',
    'Todos los editores',
    'Solo el propietario',
    'Reglas de la sala no guardadas. Inténtalo de nuevo.',
  ],
  zh: ['房间规则', '运行控制', '重置设计', '更换任务', '所有编辑者', '仅房主', '房间规则未保存，请重试。'],
  ja: [
    'ルームのルール',
    '実行操作',
    '設計のリセット',
    'ミッション変更',
    '編集者全員',
    'オーナーのみ',
    'ルームのルールを保存できませんでした。もう一度お試しください。',
  ],
  ko: [
    '방 규칙',
    '실행 제어',
    '설계 초기화',
    '미션 변경',
    '모든 편집자',
    '방장만',
    '방 규칙을 저장하지 못했습니다. 다시 시도하세요.',
  ],
  nb: [
    'Romregler',
    'Kjøring',
    'Tilbakestill tegning',
    'Bytt oppdrag',
    'Alle redaktører',
    'Bare eier',
    'Romreglene ble ikke lagret. Prøv igjen.',
  ],
} as const;

export function roomPolicyCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const [title, run, reset, mission, editors, owner, failed] = labels[lang];
  return { lang, title, areas: { run, reset, mission }, scopes: { editors, owner }, failed };
}
