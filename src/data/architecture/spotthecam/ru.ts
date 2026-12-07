import type { Arch } from '../types';
import design from './fragments/ru-design';
import features from './fragments/ru-features';

const arch: Arch = {
  summary:
    'Статический сайт на Next.js в Cloudflare показывает карту камер, а Capacitor упаковывает те же файлы в приложения для Android и iPhone. Нативный код на Kotlin и Swift ведёт функции для поездок, а один небольшой Worker хранит поездки, которыми делятся.',
  parts: [
    {
      name: 'Сборка данных о камерах',
      role: 'скрипт на TypeScript в CI каждую ночь сводит списки камер штатов и Новой Зеландии в один JSON.',
    },
    { name: 'OpenStreetMap', role: 'точка каждой камеры, ограничения на дорогах и школьные ограничения по часам.' },
    { name: 'Next.js', role: 'статическая сборка с картой, страницами сайта и страницей на каждую камеру.' },
    {
      name: 'Leaflet и MapLibre',
      role: 'Leaflet рисует камеры и поездки, а MapLibre под ними рисует тайлы OpenFreeMap.',
    },
    { name: 'Cloudflare Worker и KV', role: 'отдаёт сайт и хранит поездки, которыми делятся.' },
    {
      name: 'Capacitor и Kotlin',
      role: 'оболочка для Android с нативными службами скорости, предупреждений, поездок, маршрутов и Hey Spot.',
    },
    { name: 'Photon, Valhalla и TomTom', role: 'поиск мест, маршруты с поворотами и пробки на сегодня.' },
    { name: 'Swift и StoreKit 2', role: 'перенос кода поездок и маршрутов на iPhone и покупки в App Store.' },
  ],
  flow: [
    'Каждую ночь задача в CI скачивает списки камер штатов и Новой Зеландии.',
    'OpenStreetMap добавляет точку и ограничение дороги для каждой камеры.',
    'Next.js собирает сайт, и Cloudflare отдаёт его вместе с файлом камер.',
    'Браузер выбирает ограничение на текущую минуту и рисует карту.',
    'На телефоне нативная служба читает тот же файл и предупреждает о камерах впереди.',
    'Поездки остаются на телефоне, пока человек не поделится одной из них.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot работает на той же модели слова пробуждения, что и keepPad. Одно приложение держит микрофон для обеих фраз.',
    },
    { to: 'lumiere-player', text: 'Hey Lumi делит микрофон с Hey Spot через ту же библиотеку пробуждения.' },
    {
      to: 'Google Maps',
      text: 'Кнопка «Старт» открывает Google Maps с остановками в лучшем порядке, а приложение продолжает предупреждать.',
    },
    {
      to: 'Google Play',
      text: 'Play Billing продаёт «Убрать рекламу» и SpotTheCam Pro. AdMob показывает баннер в приложении.',
    },
    { to: 'GitHub Releases', text: 'Каждый релиз кладёт туда APK, и сборка с GitHub обновляется оттуда сама.' },
  ],
  design,
  features,
};

export default arch;
