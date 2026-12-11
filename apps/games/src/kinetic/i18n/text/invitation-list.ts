export type InvitationListCopy = {
  refresh: string;
  empty: string;
  editor: string;
  viewer: string;
  expires: string;
  cancel: string;
  confirm: string;
  keep: string;
  cancelled: string;
  failed: string;
};

export const invitationListEurope: Record<'en' | 'ru' | 'de' | 'fr' | 'es', InvitationListCopy> = {
  en: {
    refresh: 'Show unused invitations',
    empty: 'No unused invitations.',
    editor: 'Editor',
    viewer: 'Viewer',
    expires: 'Expires',
    cancel: 'Cancel invitation',
    confirm: 'Stop this invitation link? Other links and participants keep access.',
    keep: 'Keep invitation',
    cancelled: 'Invitation cancelled. Its link no longer works.',
    failed: 'Could not update invitations. Please try again.',
  },
  ru: {
    refresh: 'Показать неиспользованные приглашения',
    empty: 'Неиспользованных приглашений нет.',
    editor: 'Редактор',
    viewer: 'Зритель',
    expires: 'Истекает',
    cancel: 'Отменить приглашение',
    confirm: 'Отключить эту ссылку-приглашение? Другие ссылки и участники сохранят доступ.',
    keep: 'Оставить приглашение',
    cancelled: 'Приглашение отменено. Его ссылка больше не работает.',
    failed: 'Не удалось обновить приглашения. Попробуйте ещё раз.',
  },
  de: {
    refresh: 'Unbenutzte Einladungen anzeigen',
    empty: 'Keine unbenutzten Einladungen.',
    editor: 'Bearbeiter',
    viewer: 'Zuschauer',
    expires: 'Läuft ab',
    cancel: 'Einladung zurückziehen',
    confirm: 'Diesen Einladungslink stoppen? Andere Links und Teilnehmende behalten den Zugang.',
    keep: 'Einladung behalten',
    cancelled: 'Einladung zurückgezogen. Ihr Link funktioniert nicht mehr.',
    failed: 'Einladungen konnten nicht aktualisiert werden. Bitte erneut versuchen.',
  },
  fr: {
    refresh: 'Afficher les invitations non utilisées',
    empty: 'Aucune invitation non utilisée.',
    editor: 'Éditeur',
    viewer: 'Spectateur',
    expires: 'Expire',
    cancel: 'Annuler l’invitation',
    confirm: 'Désactiver ce lien d’invitation ? Les autres liens et participants gardent l’accès.',
    keep: 'Garder l’invitation',
    cancelled: 'Invitation annulée. Son lien ne fonctionne plus.',
    failed: 'Impossible de mettre à jour les invitations. Réessayez.',
  },
  es: {
    refresh: 'Mostrar invitaciones sin usar',
    empty: 'No hay invitaciones sin usar.',
    editor: 'Editor',
    viewer: 'Espectador',
    expires: 'Caduca',
    cancel: 'Cancelar invitación',
    confirm: '¿Desactivar este enlace de invitación? Los demás enlaces y participantes conservan el acceso.',
    keep: 'Conservar invitación',
    cancelled: 'Invitación cancelada. Su enlace ya no funciona.',
    failed: 'No se pudieron actualizar las invitaciones. Inténtalo de nuevo.',
  },
};
