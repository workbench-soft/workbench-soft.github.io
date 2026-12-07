import type { Arch } from '../types';
import design from './fragments/en-design';
import features from './fragments/en-features';

const arch: Arch = {
  summary:
    'Farnear is one React web app, wrapped in Kotlin for Android and in Capacitor for the iPhone. A Rust Worker on Cloudflare passes the sealed room messages, and the call goes straight between the devices.',
  parts: [
    { name: 'React and Vite', role: 'the screens, the room page and the home page prerendered in 9 languages.' },
    { name: 'WebRTC', role: 'sound, video and the board data channels, straight between up to 4 devices.' },
    {
      name: 'Rust Worker and Durable Object',
      role: 'one object per room passes the sealed messages and hands out relay settings.',
    },
    { name: 'TURN relays', role: 'carry the encrypted media when a direct path between 2 networks fails.' },
    {
      name: 'Board modules',
      role: 'plain TypeScript keeps the lines, the erased lines and the file transfer outside React.',
    },
    { name: 'Whisper and MediaPipe', role: 'speech to text and the video background, both on the device.' },
    { name: 'Kotlin wrapper', role: 'the Android app around the live site, with AdMob, Play Billing and the ring.' },
    { name: 'Capacitor and Swift', role: 'the iPhone app around the same site, with StoreKit and the share sheet.' },
  ],
  flow: [
    'A room link holds its key, and the page opens with it.',
    'The page joins the room on the Worker over a WebSocket.',
    'The devices swap sealed offers and network paths through the Worker.',
    'WebRTC connects the devices directly, or through a relay.',
    'Video, sound, board lines and files flow between the devices.',
  ],
  links: [
    { to: 'Cloudflare', text: 'The Worker, the Durable Object and a TURN relay run in the free tier.' },
    { to: 'consdr', text: 'The Android wrapper ports the AdMob and Play Billing code of Consdr to Kotlin.' },
    { to: 'Google Play', text: 'Play Billing sells Remove ads and Farnear Pro, and AdMob shows the Android ads.' },
    { to: 'app-updater', text: 'WBS Updater compares the installed version with the newest GitHub release.' },
    { to: 'Hugging Face', text: 'The scribe downloads the Whisper weights from there once.' },
  ],
  design,
  features,
};

export default arch;
