import type { Arch } from '../types';
import design from './fragments/ru-design';
import advanced from './fragments/ru-features-advanced';
import core from './fragments/ru-features-core';

const arch: Arch = {
  summary:
    'Приложение на Expo для Android, iPhone и браузера читает фото с домашнего NAS по WebDAV и ведёт свой индекс в SQLite. Контейнеры на NAS по желанию индексируют фото, группируют лица и отдают ссылки на альбомы.',
  parts: [
    { name: 'Expo и React Native', role: 'одна кодовая база для Android, iPhone и версии для браузера.' },
    { name: 'expo-sqlite', role: 'индекс на телефоне с датой, местом и устройством каждого файла.' },
    { name: 'WebDAV', role: 'единственная связь с NAS для списков папок, чтения заголовков, загрузок и переносов.' },
    {
      name: 'Крейт folder-rules',
      role: 'правила на Rust для папок года, места и дня, общие с настольным сортировщиком.',
    },
    {
      name: 'places.db',
      role: 'выгрузка GeoNames и OpenStreetMap внутри приложения, которая называет места без сети.',
    },
    { name: 'Контейнеры NAS на Node', role: 'быстрый индексатор, страницы альбомов и версия для браузера на NAS.' },
    { name: 'Движок лиц на Rust', role: 'запускает YuNet и SFace через tract на NAS и группирует лица по людям.' },
    {
      name: 'Фоторедактор на Konva',
      role: 'один редактор в компоненте Expo DOM, общий с Shuttrix и настольным приложением.',
    },
  ],
  flow: [
    'Фоновая задача раз в несколько часов читает список папок NAS.',
    'Она читает только заголовок каждого нового файла ради даты и GPS.',
    'Офлайн база мест называет место, а SQLite сохраняет строку.',
    'Задача планирует напоминания на 7 дней вперёд.',
    'Экраны читают индекс и грузят полные фото с NAS.',
  ],
  links: [
    { to: 'media-organizer', text: 'Настольный сортировщик подключает те же правила папок на Rust и тот же редактор.' },
    { to: 'shuttrix', text: 'Камера делит с ним фоторедактор, поиск мест и карту точек.' },
    { to: 'keeppad', text: 'Keeppad добавляет заметки в дневник человека на NAS через провайдер Android.' },
    { to: 'memories-demo-webdav', text: 'Проверка Google Play входит в этот NAS с образцами.' },
    { to: 'Tailscale', text: 'Второй адрес достаёт NAS вне дома. Funnel отдаёт ссылки на альбомы.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
