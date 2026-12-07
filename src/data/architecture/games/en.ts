import type { Arch } from '../types';
import design from './fragments/en-design';
import features from './fragments/en-features';

const arch: Arch = {
  summary:
    'Astro builds static pages, and a Preact app runs the room in the browser. One Cloudflare Worker serves the pages and gives each room its own Durable Object.',
  parts: [
    { name: 'Astro', role: 'the landing, game and info pages as static HTML for search engines.' },
    { name: 'Preact', role: 'the room app with the lobby, the games and the chat.' },
    { name: 'Cloudflare Worker', role: 'serves the pages and opens the WebSocket of each room.' },
    {
      name: 'Durable Objects',
      role: 'one object per room code keeps the state in its SQLite storage and runs the timers.',
    },
    {
      name: 'Game rules in TypeScript',
      role: 'plain classes for the room and the 3 games, tested apart from Cloudflare.',
    },
    { name: 'Shared canvas module', role: 'keeps a drawing as a list of actions on an 800 by 600 grid.' },
    { name: 'Capacitor', role: 'wraps the same pages into the Android and iOS apps with an AdMob banner.' },
  ],
  flow: [
    'The host creates a room and sends the link.',
    "Each player opens a WebSocket to the room's Durable Object.",
    'The room runs the game rules and sends the state to each player.',
    'Drawings travel as small actions every 80 ms.',
    'Alarms end each turn, and the room clears 30 minutes after it empties.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free hosts the pages and the rooms.' },
    { to: 'Google AdSense', text: 'AdSense shows the banner on the website.' },
    { to: 'Google AdMob', text: 'AdMob shows the banner in the Android and iOS apps.' },
  ],
  design,
  features,
};

export default arch;
