import { defineCopy } from './i18n/define.ts';

export const roomPolicyCopy = defineCopy(
  'room-policy',
  {
    title: 'Room rules',
    failed: 'Room rules not saved. Try again.',
    areas: { run: 'Run controls', reset: 'Design reset', mission: 'Mission change' },
    scopes: { editors: 'All editors', owner: 'Owner only' },
  },
  {
    ru: {
      title: 'Правила комнаты',
      failed: 'Правила комнаты не сохранены. Попробуйте ещё раз.',
      areas: { run: 'Запуск', reset: 'Сброс чертежа', mission: 'Смена миссии' },
      scopes: { editors: 'Все редакторы', owner: 'Только владелец' },
    },
    de: {
      title: 'Raumregeln',
      failed: 'Raumregeln nicht gespeichert. Bitte erneut versuchen.',
      areas: { run: 'Starten', reset: 'Entwurf zurücksetzen', mission: 'Mission wechseln' },
      scopes: { editors: 'Alle Bearbeitenden', owner: 'Nur Besitzer' },
    },
    fr: {
      title: 'Règles de la salle',
      failed: 'Règles de la salle non enregistrées. Réessaie.',
      areas: { run: 'Lancement', reset: 'Réinitialiser le plan', mission: 'Changer de mission' },
      scopes: { editors: 'Tous les éditeurs', owner: 'Propriétaire seul' },
    },
    es: {
      title: 'Reglas de la sala',
      failed: 'Reglas de la sala no guardadas. Inténtalo de nuevo.',
      areas: { run: 'Puesta en marcha', reset: 'Reiniciar el diseño', mission: 'Cambiar de misión' },
      scopes: { editors: 'Todos los editores', owner: 'Solo el propietario' },
    },
    zh: {
      title: '房间规则',
      failed: '房间规则未保存，请重试。',
      areas: { run: '运行控制', reset: '重置设计', mission: '更换任务' },
      scopes: { editors: '所有编辑者', owner: '仅房主' },
    },
    ja: {
      title: 'ルームのルール',
      failed: 'ルームのルールを保存できませんでした。もう一度お試しください。',
      areas: { run: '実行操作', reset: '設計のリセット', mission: 'ミッション変更' },
      scopes: { editors: '編集者全員', owner: 'オーナーのみ' },
    },
    ko: {
      title: '방 규칙',
      failed: '방 규칙을 저장하지 못했습니다. 다시 시도하세요.',
      areas: { run: '실행 제어', reset: '설계 초기화', mission: '미션 변경' },
      scopes: { editors: '모든 편집자', owner: '방장만' },
    },
    nb: {
      title: 'Romregler',
      failed: 'Romreglene ble ikke lagret. Prøv igjen.',
      areas: { run: 'Kjøring', reset: 'Tilbakestill tegning', mission: 'Bytt oppdrag' },
      scopes: { editors: 'Alle redaktører', owner: 'Bare eier' },
    },
  },
);
