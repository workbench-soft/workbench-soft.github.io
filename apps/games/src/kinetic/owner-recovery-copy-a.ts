export type OwnerRecoveryCopy = {
  action: string;
  explain: string;
  confirm: string;
  cancel: string;
  working: string;
  recovered: string;
  member: string;
  notLinked: string;
  unavailable: string;
};

export const ownerRecoveryEurope: Record<'en' | 'ru' | 'de' | 'fr' | 'es', OwnerRecoveryCopy> = {
  en: {
    action: 'Recover owner access on this device',
    explain: 'Owner access on other devices stops until they recover it again with this profile.',
    confirm: 'Confirm owner recovery',
    cancel: 'Cancel owner recovery',
    working: 'Recovering owner access…',
    recovered: 'Owner access restored. Reconnecting…',
    member: 'This device already has access to this workshop.',
    notLinked: 'This profile is not linked to the workshop owner.',
    unavailable: 'Owner recovery is unavailable. Please try again.',
  },
  ru: {
    action: 'Восстановить права владельца на этом устройстве',
    explain: 'На других устройствах права владельца пропадут, пока их снова не восстановят этим профилем.',
    confirm: 'Подтвердить восстановление владельца',
    cancel: 'Отменить восстановление владельца',
    working: 'Восстанавливаем права владельца…',
    recovered: 'Права владельца восстановлены. Переподключаемся…',
    member: 'У этого устройства уже есть доступ к мастерской.',
    notLinked: 'Этот профиль не привязан к владельцу мастерской.',
    unavailable: 'Восстановление владельца недоступно. Попробуйте ещё раз.',
  },
  de: {
    action: 'Besitzerzugang auf diesem Gerät wiederherstellen',
    explain: 'Auf anderen Geräten endet der Besitzerzugang, bis sie ihn mit diesem Profil wiederherstellen.',
    confirm: 'Wiederherstellung bestätigen',
    cancel: 'Wiederherstellung abbrechen',
    working: 'Besitzerzugang wird wiederhergestellt…',
    recovered: 'Besitzerzugang wiederhergestellt. Verbindung wird erneuert…',
    member: 'Dieses Gerät hat bereits Zugang zu dieser Werkstatt.',
    notLinked: 'Dieses Profil ist nicht mit dem Besitzer der Werkstatt verknüpft.',
    unavailable: 'Wiederherstellung nicht verfügbar. Bitte erneut versuchen.',
  },
  fr: {
    action: 'Récupérer l’accès propriétaire sur cet appareil',
    explain: 'L’accès propriétaire s’arrête sur les autres appareils jusqu’à une nouvelle récupération avec ce profil.',
    confirm: 'Confirmer la récupération',
    cancel: 'Annuler la récupération',
    working: 'Récupération de l’accès propriétaire…',
    recovered: 'Accès propriétaire rétabli. Reconnexion…',
    member: 'Cet appareil a déjà accès à cet atelier.',
    notLinked: 'Ce profil n’est pas lié au propriétaire de l’atelier.',
    unavailable: 'Récupération indisponible. Réessayez.',
  },
  es: {
    action: 'Recuperar el acceso de propietario en este dispositivo',
    explain: 'El acceso de propietario se detiene en otros dispositivos hasta que lo recuperen con este perfil.',
    confirm: 'Confirmar recuperación',
    cancel: 'Cancelar recuperación',
    working: 'Recuperando el acceso de propietario…',
    recovered: 'Acceso de propietario restablecido. Reconectando…',
    member: 'Este dispositivo ya tiene acceso a este taller.',
    notLinked: 'Este perfil no está vinculado al propietario del taller.',
    unavailable: 'La recuperación no está disponible. Inténtalo de nuevo.',
  },
};
