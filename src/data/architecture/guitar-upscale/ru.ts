import type { Arch } from '../types';
import design from './fragments/ru-design';
import features from './fragments/ru-features';

const arch: Arch = {
  summary:
    'Приложение на Next.js работает в браузере и на Cloudflare Workers. Capacitor упаковывает ту же сборку в приложения для Android и iPhone, а звуковой движок работает на устройстве.',
  parts: [
    {
      name: 'Next.js и React',
      role: 'одна страница с каждой функцией: сервер рендерит её один раз, дальше она работает в браузере.',
    },
    { name: 'Звуковой движок', role: 'плееры и рекордеры вне React, связанные шиной событий на RxJS.' },
    { name: 'Web Workers', role: 'часы такта, поиск аппликатур и распознавание аккордов вне главного потока.' },
    { name: 'smplr и Web Audio', role: 'сэмплы инструментов General MIDI с шиной реверба и дилея.' },
    { name: 'Redux Toolkit', role: 'настройки и состояние экрана, которые хранятся в браузере.' },
    { name: 'Konva', role: 'холсты для грифа, piano roll и табулатуры.' },
    {
      name: 'Capacitor',
      role: 'упаковывает статическую сборку в приложения для Android и iPhone с нативными плагинами.',
    },
    {
      name: 'Cloudflare Workers и KV',
      role: 'держат серверную сборку через OpenNext, проксируют сайты песен и хранят встроенные песни.',
    },
  ],
  flow: [
    'Нажатие, аккорд или загруженная песня кладут ноты на шину событий.',
    'Часы в Web Worker держат в такте проигрывание, бой и лупер.',
    'Библиотека smplr играет каждую ноту через реверб и дилей.',
    'Рекордеры записывают ноты по тикам для piano roll и MIDI.',
    'Песни и тексты с чужих сайтов приходят через Worker на Cloudflare.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player открывает играющую песню в Guitar Upscale по ссылке.' },
    { to: 'keeppad', text: 'Фразу Hey Guitar слышит та же модель ключевых слов sherpa-onnx, что и в KeepPad.' },
    { to: 'Songsterr', text: 'Табы Songsterr приходят через прокси на Worker и становятся файлами Guitar Pro.' },
    { to: 'Google Play', text: 'Google Play продаёт Pro и Remove ads, а AdMob показывает рекламу.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers держат сайт, а KV хранит встроенные песни.' },
  ],
  design,
  features,
};

export default arch;
