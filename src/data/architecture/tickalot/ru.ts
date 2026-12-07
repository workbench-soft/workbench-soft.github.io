import type { Arch } from '../types';
import design from './fragments/ru-design';
import features from './fragments/ru-features';

const arch: Arch = {
  summary:
    'Одно приложение на Expo работает на Android и в вебе и хранит каждый список в SQLite на устройстве. Общий список идёт ещё и в Firestore, а своего сервера у приложения нет.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'одна кодовая база для приложения на Android и для сайта, который отдаёт Firebase Hosting.',
    },
    { name: 'SQLite', role: 'каждый список и пункт на устройстве через expo-sqlite, а в браузере на wasm.' },
    { name: 'Firestore', role: 'общие списки, ряды магазинов и маршруты по ним, за анонимным входом.' },
    {
      name: 'Парсер фраз и словарь эмодзи',
      role: 'правила в телефоне, которые делят фразу на пункты и подбирают каждому эмодзи и раздел.',
    },
    { name: 'OpenStreetMap', role: 'поиск магазина и магазин, в котором стоит телефон.' },
    {
      name: 'Wikipedia and Wikidata',
      role: 'город и его достопримечательности, через Worker из Tripforge, когда он отвечает.',
    },
    { name: 'Coles and Woolworths', role: 'цены за единицу из поиска на сайте каждого магазина.' },
    { name: 'Google Play', role: 'реклама AdMob и покупки «Убрать рекламу» и Pro через expo-iap.' },
  ],
  flow: [
    'Человек пишет или диктует пункты, и парсер их разделяет.',
    'Телефон сразу сохраняет каждый пункт в SQLite.',
    'Кнопка «Поделиться» отправляет список в Firestore и открывает ссылку.',
    'Второй телефон открывает ссылку и следит за списком в Firestore.',
    'Отметка на одном телефоне видна на другом через секунду или две.',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'Ссылка на поездку из Tripforge создаёт список мест и список вещей. Из списка мест есть ссылка обратно, чтобы спланировать перелёты.',
    },
    {
      to: 'guitar-upscale',
      text: 'Песня из списка «Песни для разучивания» открывается в Guitar Upscale, чтобы играть под неё.',
    },
    { to: 'Firebase', text: 'Firestore синхронизирует общие списки, а Hosting отдаёт сайт.' },
    { to: 'OpenStreetMap', text: 'Nominatim ищет магазин по названию, а Overpass находит магазин рядом.' },
    { to: 'Google Play', text: 'AdMob показывает рекламу, а Play Billing продаёт «Убрать рекламу» и Pro.' },
  ],
  design,
  features,
};

export default arch;
