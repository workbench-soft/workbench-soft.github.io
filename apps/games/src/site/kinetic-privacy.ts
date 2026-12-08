export const KINETIC_PRIVACY = {
  en: [
    {
      h: 'Kinetic Studio: local and shared workshops',
      p: [
        'Local projects, saved simulations, personal progress and tutorial preferences can stay in your browser. Use the local project and progress controls to export or delete them. Clearing browser data can remove your local copies; keep an export if needed.',
        'Shared Kinetic workshops store designs, simulation checkpoints, participant identifiers, membership credentials in hashed form, and earned workshop credits on the server. They can remain after everyone leaves so you can resume later. The 30-minute party-game deletion rule does not apply to Kinetic.',
        'Treat workshop links and private invitations as sensitive. Share them only with the intended people. Private workshops require the appropriate membership; shared history may remain when a participant leaves.',
      ],
    },
    {
      h: 'Kinetic Studio: optional guest profiles and publishing',
      p: [
        'Where enabled in a web browser, a guest profile does not require a name, email or password. It stores verified achievements, a random profile identity, hashed device and transfer credentials, and explicitly linked workshop identities. The secure session cookie lasts up to one year; a transfer code expires after ten minutes. Keep transfer codes private. Guest profiles are not available inside the installed Android or iOS app.',
        'Signing out revokes this device, not the profile. When profile deletion is available, the confirmation revokes all devices and unused transfer codes and requests removal of profile data, owned published missions and workshop associations. Shared workshop history, local projects, exported files and copies held by others are separate. Cleanup can continue after the request is accepted. A minimal revocation marker remains to prevent reuse of the deleted identity. If you lose all device access without deleting the profile, contact us for removal.',
        'To request deletion without opening a workshop or reinstalling an app, visit the <a href="https://games.workbench-soft.com/games/kinetic-profile/">Kinetic guest profile deletion page</a>.',
        'To protect the profile service from abuse, the application derives keyed pseudonyms from the network address supplied by Cloudflare. Profile creation reservations expire after one hour; request-rate counters are checked in one-minute windows. These counters do not use your profile ID or device credentials. Shared networks can share a limit. Cloudflare may separately process request information for hosting and security.',
        'Published community missions, where available, can be visible to others. Do not include personal information in public text or designs. Anonymous safety-report reasons and counts may remain after profile deletion. Rejected or withdrawn community snapshots are scheduled for cleanup after 30 days. Contact us for removal requests that the available controls cannot handle.',
      ],
    },
  ],
  ru: [
    {
      h: 'Kinetic Studio: локальные и общие мастерские',
      p: [
        'Локальные проекты, сохранённые симуляции, личный прогресс и настройки обучения могут храниться в браузере. Для экспорта и удаления используйте соответствующие средства управления проектами и прогрессом. Очистка данных браузера может удалить локальные копии; при необходимости сохраните экспорт.',
        'Общие мастерские Kinetic хранят на сервере чертежи, контрольные точки симуляции, идентификаторы участников, хеши ключей доступа и заработанные достижения мастерской. Данные могут сохраняться после ухода всех участников, чтобы позднее продолжить работу. Правило удаления через 30 минут для игр компании не распространяется на Kinetic.',
        'Не передавайте ссылки на мастерские и приватные приглашения посторонним. Доступ к приватным мастерским требует соответствующих прав; общая история может сохраняться после выхода участника.',
      ],
    },
    {
      h: 'Kinetic Studio: необязательные гостевые профили и публикации',
      p: [
        'Если гостевые профили доступны в браузере, для их создания не нужны имя, электронная почта или пароль. Профиль хранит подтверждённые достижения, случайный идентификатор, хеши ключей устройств и переноса, а также идентификаторы явно связанных мастерских. Защищённый cookie сеанса действует до года, код переноса — десять минут. Не передавайте коды посторонним. В установленных приложениях Android и iOS гостевые профили недоступны.',
        'Выход отзывает доступ текущего устройства, но не удаляет профиль. Если удаление профиля доступно, подтверждение отзывает доступ всех устройств и неиспользованные коды переноса и запускает удаление данных профиля, принадлежащих ему публикаций и связей с мастерскими. Общая история мастерских, локальные проекты, экспортированные файлы и копии у других людей независимы от профиля. Очистка может продолжаться после принятия запроса. Минимальная отметка об отзыве сохраняется, чтобы удалённый идентификатор нельзя было использовать повторно. Если вы потеряли доступ со всех устройств, не удалив профиль, обратитесь к нам для удаления.',
        'Чтобы запросить удаление без открытия мастерской или повторной установки приложения, перейдите на <a href="https://games.workbench-soft.com/games/kinetic-profile/">страницу удаления гостевого профиля Kinetic (на английском)</a>.',
        'Для защиты сервиса профилей от злоупотреблений приложение вычисляет псевдонимы с секретным ключом на основе сетевого адреса, предоставленного Cloudflare. Записи о разрешениях на создание профилей истекают через час; счётчики запросов проверяются в минутных интервалах. Эти счётчики не используют идентификатор профиля или ключи устройств. Общие сети могут иметь общий лимит. Cloudflare может отдельно обрабатывать сведения о запросах для хостинга и защиты.',
        'Опубликованные задания сообщества, если эта функция доступна, могут быть видны другим людям. Не включайте личные данные в публичные тексты и чертежи. Обезличенные причины и число жалоб могут сохраняться после удаления профиля. Отклонённые или отозванные копии заданий подлежат очистке через 30 дней. Обратитесь к нам, если доступные средства управления не позволяют удалить данные.',
      ],
    },
  ],
};
