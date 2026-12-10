export type ProfileSyncCopy = {
  note: string;
  action: string;
  syncing: string;
  synced: string;
  tooLarge: string;
  failed: string;
  session: string;
};

// `synced` holds {count}, the number of completed missions on the profile.
export const profileSyncEurope: Record<'en' | 'ru' | 'de' | 'fr' | 'es', ProfileSyncCopy> = {
  en: {
    note: 'Practice progress syncs between your signed-in devices. It stays personal and unverified.',
    action: 'Sync personal progress now',
    syncing: 'Syncing personal progress…',
    synced: 'Personal progress synced: {count} completed missions on this profile.',
    tooLarge: 'Personal progress is too large to sync. Export a backup file instead.',
    failed: 'Personal progress sync failed. Progress stays on this device; try again later.',
    session: 'Profile session changed. Refresh the profile and try again.',
  },
  ru: {
    note: 'Прогресс тренировок синхронизируется между вашими устройствами с этим профилем. Он остаётся личным и не подтверждённым.',
    action: 'Синхронизировать личный прогресс',
    syncing: 'Синхронизируем личный прогресс…',
    synced: 'Личный прогресс синхронизирован: в профиле {count} пройденных миссий.',
    tooLarge: 'Личный прогресс слишком большой для синхронизации. Экспортируйте файл резервной копии.',
    failed: 'Не удалось синхронизировать личный прогресс. Он остаётся на этом устройстве; попробуйте позже.',
    session: 'Сеанс профиля изменился. Обновите профиль и попробуйте снова.',
  },
  de: {
    note: 'Der Übungsfortschritt wird zwischen deinen angemeldeten Geräten abgeglichen. Er bleibt persönlich und unbestätigt.',
    action: 'Persönlichen Fortschritt jetzt abgleichen',
    syncing: 'Persönlicher Fortschritt wird abgeglichen…',
    synced: 'Persönlicher Fortschritt abgeglichen: {count} abgeschlossene Missionen in diesem Profil.',
    tooLarge: 'Der persönliche Fortschritt ist zu groß zum Abgleichen. Exportiere stattdessen eine Sicherungsdatei.',
    failed: 'Abgleich fehlgeschlagen. Der Fortschritt bleibt auf diesem Gerät; versuche es später erneut.',
    session: 'Die Profilsitzung hat sich geändert. Aktualisiere das Profil und versuche es erneut.',
  },
  fr: {
    note: 'La progression d’entraînement se synchronise entre vos appareils connectés. Elle reste personnelle et non vérifiée.',
    action: 'Synchroniser la progression maintenant',
    syncing: 'Synchronisation de la progression personnelle…',
    synced: 'Progression synchronisée : {count} missions terminées sur ce profil.',
    tooLarge: 'La progression est trop volumineuse pour être synchronisée. Exportez plutôt un fichier de sauvegarde.',
    failed: 'Échec de la synchronisation. La progression reste sur cet appareil ; réessayez plus tard.',
    session: 'La session du profil a changé. Actualisez le profil et réessayez.',
  },
  es: {
    note: 'El progreso de práctica se sincroniza entre tus dispositivos con sesión iniciada. Sigue siendo personal y no verificado.',
    action: 'Sincronizar progreso personal ahora',
    syncing: 'Sincronizando progreso personal…',
    synced: 'Progreso personal sincronizado: {count} misiones completadas en este perfil.',
    tooLarge: 'El progreso personal es demasiado grande para sincronizarlo. Exporta un archivo de copia de seguridad.',
    failed: 'No se pudo sincronizar. El progreso sigue en este dispositivo; inténtalo más tarde.',
    session: 'La sesión del perfil cambió. Actualiza el perfil e inténtalo de nuevo.',
  },
};
