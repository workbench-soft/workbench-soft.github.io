import type { SiteLang } from '../shared/protocol.ts';
import { privacyInfo } from './privacy-info.ts';

export type InfoKey = 'privacy' | 'about';
type Info = { title: string; description: string; sections: { h?: string; p: string[] }[] };

// Cloudflare Email Routing forwards it once the domain is set up.
export const CONTACT = 'hello@workbench-soft.com';

export const INFO: Record<InfoKey, Record<SiteLang, Info>> = {
  privacy: privacyInfo(CONTACT),
  about: {
    en: {
      title: 'About Workbench Games',
      description:
        'Workbench Games makes free party games for friends: drawing, guessing and word games that run in the browser.',
      sections: [
        {
          p: [
            'Workbench Games is a small studio of free party games. Each game runs in the browser, so friends join with a link and play on any device.',
            'The games are free for players. Ads in the lobby and on the results screen pay for the servers, and the game screens stay clear.',
          ],
        },
        { h: 'Contact', p: [`Ideas, bugs, or words to add: <a href="mailto:${CONTACT}">${CONTACT}</a>.`] },
      ],
    },
    ru: {
      title: 'О Workbench Games',
      description:
        'Workbench Games делает бесплатные игры для компании: рисовалки, угадайки и игры в слова прямо в браузере.',
      sections: [
        {
          p: [
            'Workbench Games делает бесплатные игры для компании. Каждая игра работает в браузере, поэтому друзья заходят по ссылке и играют с любого устройства.',
            'Игры бесплатны для игроков. Реклама в лобби и на экране итогов оплачивает серверы, а во время игры её нет.',
          ],
        },
        { h: 'Связь', p: [`Идеи, ошибки или слова для игр: <a href="mailto:${CONTACT}">${CONTACT}</a>.`] },
      ],
    },
  },
};
