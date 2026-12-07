import type { Arch } from '../types';
import design from './fragments/ru-design';
import features from './fragments/ru-features';

const arch: Arch = {
  summary:
    'Одно приложение на Kotlin для телефонов Android и Google TV играет файлы с телефона, флешки или SMB-шары на libVLC. Библиотеки и места хранятся на устройстве в SQLite, а APK с GitHub добавляет музыку из интернета.',
  parts: [
    { name: 'Kotlin и Android Views', role: 'экраны для пульта и для касаний, в одном приложении для телефона и ТВ.' },
    { name: 'libVLC', role: 'играет видео и музыку, читает теги и открывает SMB-шары.' },
    { name: 'SQLite', role: 'позиции, библиотеки музыки, книг и видео и место в каждой книге.' },
    { name: 'Media3', role: 'музыкальная сессия с уведомлением, кнопками на экране блокировки и кнопками Bluetooth.' },
    { name: 'WorkManager', role: 'сканирует папки с музыкой, книгами и видео в фоне.' },
    { name: 'sherpa-onnx', role: 'распознаватель ключевой фразы, который слышит Hey Lumi на телефоне.' },
    {
      name: 'Chaquopy и yt-dlp',
      role: 'онлайн-модуль с названиями из MusicBrainz и звуком с YouTube, только в APK с GitHub.',
    },
    { name: 'Google Play Billing и AdMob', role: 'покупки Pro и «Убрать рекламу» и баннер на телефоне.' },
  ],
  flow: [
    'Человек добавляет папку телефона, флешку или SMB-шару.',
    'Фоновое сканирование пишет названия и теги в SQLite на устройстве.',
    'Главный экран показывает файлы, песни, книги и видео.',
    'Тап, кнопка пульта или голосовая команда выбирает, что играть.',
    'libVLC играет файл, а приложение по ходу сохраняет место.',
  ],
  links: [
    {
      to: 'guitar-upscale',
      text: '«Найти табы» открывает Guitar Upscale на песне, которая играет, через ссылку Android.',
    },
    { to: 'spotthecam', text: 'Hey Lumi делит микрофон с Hey Spot, поэтому обе фразы работают сразу.' },
    { to: 'keeppad', text: 'Hey Lumi использует ту же модель ключевых фраз, что Hey Keep, и делит с ним микрофон.' },
    { to: 'GitHub', text: 'APK и его обновления приходят из релизов на GitHub.' },
    { to: 'Google Play', text: 'Сборка для Play, её обновления и покупки Pro и «Убрать рекламу».' },
  ],
  design,
  features,
};

export default arch;
