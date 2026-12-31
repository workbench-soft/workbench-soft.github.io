import { KINETIC_PRIVACY } from './kinetic-privacy.ts';

export function privacyInfo(contact: string) {
  return {
    en: {
      title: 'Privacy policy',
      description: 'What Workbench Games stores, what the ads use, and how to ask for your data to be removed.',
      sections: [
        { p: ['Last updated: 8 December 2026.'] },
        {
          h: 'What the games store',
          p: [
            'Party games do not require accounts. Your browser keeps the name and the color you pick, and a random key that brings you back to your seat after a reload.',
            'A party-game room keeps the names, the scores, the chat and the drawings of its game while people play. 30 minutes after the last player leaves, the room deletes all of it.',
          ],
        },
        ...KINETIC_PRIVACY.en,
        {
          h: 'Ads',
          p: [
            'Kinetic checks purchases that remove ads through Google Play or the App Store. The result stays on this device. When Kinetic runs on iOS, it requests non-personalized ads. Direct Android installations contact GitHub to check for and download updates.',
            'The site shows ads from Google AdSense, and the Android and iOS apps show ads from Google AdMob. Google may use cookies or device identifiers to pick and measure ads.',
            'In the EU, the UK and Switzerland a consent message asks before personal ads show. In the apps, the Ad privacy choices button on this page changes the answer. Read how Google uses data at <a href="https://policies.google.com/technologies/partner-sites">policies.google.com</a>.',
          ],
        },
        {
          h: 'Hosting',
          p: ['Cloudflare hosts the site and the rooms. Cloudflare keeps short term request logs for security.'],
        },
        {
          h: 'Children',
          p: [
            'The games are for a general audience and do not ask for personal information.',
            'A room in kids mode shows no ads. Its voice button uses the speech recognition of the browser or the phone. In Chrome and on Android, Google turns the speech into text.',
          ],
        },
        { h: 'Contact', p: [`Questions or a removal request: <a href="mailto:${contact}">${contact}</a>.`] },
      ],
    },
    ru: {
      title: 'Политика конфиденциальности',
      description: 'Что хранит Workbench Games, какие данные использует реклама и как попросить удалить ваши данные.',
      sections: [
        { p: ['Обновлено: 8 декабря 2026.'] },
        {
          h: 'Что хранят игры',
          p: [
            'Игры для компании не требуют аккаунта. Браузер хранит выбранные имя и цвет и случайный ключ, по которому вы возвращаетесь на своё место после перезагрузки.',
            'Комната игры для компании хранит имена, очки, чат и рисунки своей игры, пока идёт игра. Через 30 минут после ухода последнего игрока комната удаляет всё это.',
          ],
        },
        ...KINETIC_PRIVACY.ru,
        {
          h: 'Реклама',
          p: [
            'Kinetic проверяет покупку отключения рекламы через Google Play или App Store. Результат хранится на устройстве. На iOS Kinetic запрашивает неперсонализированную рекламу. При прямой установке APK приложение обращается к GitHub для проверки и загрузки обновлений.',
            'Сайт показывает рекламу Google AdSense, а приложения для Android и iOS показывают рекламу Google AdMob. Google может использовать cookie или идентификаторы устройства, чтобы подбирать и измерять рекламу.',
            'В ЕС, Великобритании и Швейцарии перед персональной рекламой появляется запрос согласия. В приложениях ответ меняет кнопка «Настройки рекламы» на этой странице. Как Google использует данные: <a href="https://policies.google.com/technologies/partner-sites">policies.google.com</a>.',
          ],
        },
        {
          h: 'Хостинг',
          p: ['Сайт и комнаты работают на Cloudflare. Cloudflare хранит короткие журналы запросов для защиты.'],
        },
        {
          h: 'Дети',
          p: [
            'Игры рассчитаны на широкую аудиторию и не просят личных данных.',
            'В комнате с детским режимом нет рекламы. Кнопка голоса использует распознавание речи браузера или телефона. В Chrome и на Android речь в текст переводит Google.',
          ],
        },
        { h: 'Связь', p: [`Вопросы и просьбы об удалении: <a href="mailto:${contact}">${contact}</a>.`] },
      ],
    },
  };
}
