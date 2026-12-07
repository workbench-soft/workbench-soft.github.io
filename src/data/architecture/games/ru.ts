import type { Arch } from '../types';
import design from './fragments/ru-design';
import features from './fragments/ru-features';

const arch: Arch = {
  summary:
    'Astro собирает статические страницы, а приложение на Preact ведёт комнату в браузере. Один Worker на Cloudflare отдаёт страницы и даёт каждой комнате свой Durable Object.',
  parts: [
    { name: 'Astro', role: 'главная страница, страницы игр и справки в виде статического HTML для поисковиков.' },
    { name: 'Preact', role: 'приложение комнаты с лобби, играми и чатом.' },
    { name: 'Cloudflare Worker', role: 'отдаёт страницы и открывает WebSocket каждой комнаты.' },
    { name: 'Durable Objects', role: 'один объект на код комнаты хранит состояние в своём SQLite и ведёт таймеры.' },
    {
      name: 'Правила игр на TypeScript',
      role: 'простые классы для комнаты и 3 игр, которые тестируются без Cloudflare.',
    },
    { name: 'Общий модуль холста', role: 'хранит рисунок как список действий на сетке 800 на 600.' },
    { name: 'Capacitor', role: 'упаковывает те же страницы в приложения для Android и iOS с баннером AdMob.' },
  ],
  flow: [
    'Хозяин создаёт комнату и шлёт ссылку.',
    'Каждый игрок открывает WebSocket к Durable Object комнаты.',
    'Комната ведёт правила игры и шлёт состояние каждому игроку.',
    'Рисунки идут мелкими действиями каждые 80 мс.',
    'Будильники завершают ходы, а комната стирается через 30 минут после ухода игроков.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free держит страницы и комнаты.' },
    { to: 'Google AdSense', text: 'AdSense показывает баннер на сайте.' },
    { to: 'Google AdMob', text: 'AdMob показывает баннер в приложениях для Android и iOS.' },
  ],
  design,
  features,
};

export default arch;
