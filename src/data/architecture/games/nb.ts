import type { Arch } from '../types';
import design from './fragments/nb-design';
import features from './fragments/nb-features';

const arch: Arch = {
  summary:
    'Astro bygger statiske sider, og en Preact-app driver rommet i nettleseren. Én Cloudflare Worker leverer sidene og gir hvert rom sitt eget Durable Object.',
  parts: [
    { name: 'Astro', role: 'start, spill og infosider som statisk HTML for søkemotorer.' },
    { name: 'Preact', role: 'romappen med lobbyen, spillene og chatten.' },
    { name: 'Cloudflare Worker', role: 'leverer sidene og åpner WebSocket for hvert rom.' },
    {
      name: 'Durable Objects',
      role: 'ett objekt per romkode holder tilstanden i sin SQLite-lagring og styrer tidtakerne.',
    },
    { name: 'Spillregler i TypeScript', role: 'enkle klasser for rommet og de 3 spillene, testet uten Cloudflare.' },
    {
      name: 'Delt lerretsmodul',
      role: 'holder en tegning som en liste med handlinger på et rutenett på 800 ganger 600.',
    },
    { name: 'Capacitor', role: 'pakker de samme sidene inn i appene for Android og iOS med et AdMob-banner.' },
  ],
  flow: [
    'Verten lager et rom og sender lenken.',
    'Hver spiller åpner en WebSocket til rommets Durable Object.',
    'Rommet kjører spillreglene og sender tilstanden til hver spiller.',
    'Tegninger reiser som små handlinger hvert 80. ms.',
    'Alarmer avslutter hver runde, og et tomt rom slettes etter 30 minutter.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free kjører sidene og rommene.' },
    { to: 'Google AdSense', text: 'AdSense viser banneret på nettstedet.' },
    { to: 'Google AdMob', text: 'AdMob viser banneret i appene for Android og iOS.' },
  ],
  design,
  features,
};

export default arch;
