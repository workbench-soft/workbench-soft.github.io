import type { Arch } from '../types';
import design from './fragments/es-design';
import features from './fragments/es-features';

const arch: Arch = {
  summary:
    'Astro construye páginas estáticas, y una app de Preact lleva la sala en el navegador. Un solo Worker de Cloudflare sirve las páginas y da a cada sala su propio Durable Object.',
  parts: [
    { name: 'Astro', role: 'las páginas de inicio, de juego y de información en HTML estático para los buscadores.' },
    { name: 'Preact', role: 'la app de la sala con el lobby, los juegos y el chat.' },
    { name: 'Cloudflare Worker', role: 'sirve las páginas y abre el WebSocket de cada sala.' },
    {
      name: 'Durable Objects',
      role: 'un objeto por código de sala guarda el estado en su almacén SQLite y lleva los temporizadores.',
    },
    {
      name: 'Reglas de juego en TypeScript',
      role: 'clases simples para la sala y los 3 juegos, probadas fuera de Cloudflare.',
    },
    {
      name: 'Módulo de lienzo compartido',
      role: 'guarda un dibujo como una lista de acciones sobre una rejilla de 800 por 600.',
    },
    { name: 'Capacitor', role: 'empaqueta las mismas páginas en las apps de Android e iOS con un banner de AdMob.' },
  ],
  flow: [
    'El anfitrión crea una sala y manda el enlace.',
    'Cada jugador abre un WebSocket al Durable Object de la sala.',
    'La sala aplica las reglas del juego y manda el estado a cada jugador.',
    'Los dibujos viajan como acciones pequeñas cada 80 ms.',
    'Las alarmas cierran los turnos, y una sala vacía se borra tras 30 minutos.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free aloja las páginas y las salas.' },
    { to: 'Google AdSense', text: 'AdSense muestra el banner en el sitio web.' },
    { to: 'Google AdMob', text: 'AdMob muestra el banner en las apps de Android e iOS.' },
  ],
  design,
  features,
};

export default arch;
