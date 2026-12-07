import type { Arch } from '../types';
import design from './fragments/ru-design';
import features from './fragments/ru-features';

const arch: Arch = {
  summary:
    'Farnear: одно веб-приложение на React, обёрнутое в Kotlin для Android и в Capacitor для iPhone. Воркер на Rust в Cloudflare передаёт запечатанные сообщения комнаты, а сам звонок идёт напрямую между устройствами.',
  parts: [
    { name: 'React и Vite', role: 'экраны, страница комнаты и главная страница, заранее собранная на 9 языках.' },
    { name: 'WebRTC', role: 'звук, видео и каналы данных доски, напрямую между 4 устройствами максимум.' },
    {
      name: 'Воркер на Rust и Durable Object',
      role: 'один объект на комнату передаёт запечатанные сообщения и выдаёт настройки релея.',
    },
    { name: 'Релеи TURN', role: 'передают зашифрованный звонок, когда прямой путь между 2 сетями не проходит.' },
    { name: 'Модули доски', role: 'чистый TypeScript держит линии, стёртые линии и передачу файлов вне React.' },
    { name: 'Whisper и MediaPipe', role: 'речь в текст и фон видео, оба прямо на устройстве.' },
    {
      name: 'Обёртка на Kotlin',
      role: 'приложение Android вокруг живого сайта, с AdMob, Play Billing и звонком на телефон.',
    },
    { name: 'Capacitor и Swift', role: 'приложение iPhone вокруг того же сайта, со StoreKit и меню «Поделиться».' },
  ],
  flow: [
    'Ссылка на комнату хранит её ключ, и страница открывается с ним.',
    'Страница входит в комнату на воркере через WebSocket.',
    'Устройства обмениваются запечатанными предложениями и сетевыми путями через воркер.',
    'WebRTC соединяет устройства напрямую или через релей.',
    'Видео, звук, линии доски и файлы идут между устройствами.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Воркер, Durable Object и релей TURN работают в бесплатном тарифе.' },
    { to: 'consdr', text: 'Обёртка Android переносит код AdMob и Play Billing из Consdr на Kotlin.' },
    {
      to: 'Google Play',
      text: 'Play Billing продаёт «Убрать рекламу» и Farnear Pro, AdMob показывает рекламу на Android.',
    },
    { to: 'app-updater', text: 'WBS Updater сравнивает установленную версию с новейшим релизом на GitHub.' },
    { to: 'Hugging Face', text: 'Отсюда расшифровщик один раз скачивает веса Whisper.' },
  ],
  design,
  features,
};

export default arch;
