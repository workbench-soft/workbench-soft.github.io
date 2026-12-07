import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Install Farnear':
    "The page retains the browser's install event before language loading. A click opens its one-use prompt; the manifest launches the existing home page and browser storage.",
  'Calls through a link':
    'The end of the link holds the room key, so the Worker sees only sealed messages. WebRTC then joins up to 4 devices in a mesh.',
  'Recover a dropped call':
    'After a drop one side sends an ICE restart offer, up to 3 times. A queue per peer keeps an old answer from winning.',
  'Return to a call':
    'The browser remembers the open call for 30 minutes, so the link joins again by itself. A Web Lock per room lets a newer tab take the call over.',
  'Relay for blocked networks':
    'The Worker hands each browser short lived TURN settings over its socket. ICE tries direct paths first and falls back to a relay.',
  'Share the call link':
    'The invite panel builds a draft for Gmail, WhatsApp or Telegram in the app language. Other apps opens the share sheet of the system.',
  'Join with a room code':
    "The code is a hash of the room key. A device in the room answers it through a CPace handshake in a Nostr lobby, so a relay that watches can't read the link.",
  'Saved rooms':
    'A room link sits in the browser storage under a name, and no server keeps the list. The same key opens the same room each time.',
  Board:
    'Plain modules hold the lines and the erased lines as 2 sets, sent over WebRTC data channels. A canvas draws them outside React.',
  'Share an image or video':
    'The file goes in chunks over its own data channel to each person. The play, pause and seek of the sharer go over the control channel.',
  'Music on the board':
    'Each device reads the bitrate with music-metadata and runs one FFT per column of the decoded file. The file goes over the board file channel like a video, and the shared player uses the video sync.',
  Lessons:
    'The owner device of a lesson room sends the lock, the time left and its zoom over the control channel. The board keeps the lines of each page, and the slides wait in IndexedDB.',
  'Lesson tasks':
    "The question and the answers ride the control channel. Each student's notebook is a board of its own that only the teacher gets, and a dragged word or stamp goes out as a newer copy of the item.",
  'Contacts and ringing':
    'The ring is a web push sealed for the other device and sent through the Worker. The Android app takes it through Google Play services, with no Firebase.',
  'Ads and remove ads':
    'AdMob shows the Android banner and the ad after a call. Play Billing sells the removal, and the room page loads no ad script.',
  'Farnear Pro':
    'Play Billing sells Pro in the Android app, and browsers get the tools free. A device with Pro says so in its sealed hello, so the room opens the board.',
  'Android app':
    'A Kotlin WebView wrapper loads the live site and passes the camera and microphone through. CI signs each APK and puts it in a public GitHub release.',
  'iPhone app':
    'Capacitor loads the live site, and Swift twins of the Kotlin parts add StoreKit, AdMob and the share sheet. The code waits for its first build.',
  Languages: 'i18next holds the 9 catalogs, and a pick switches each screen at once. The choice stays on the device.',
  'App icon':
    'One SVG is the source of the favicon, the web icons and the Android launcher sizes. Android also gets an adaptive and a themed icon.',
  'Call stage':
    'A stage module picks the large tile and the strip from the pin and the shared screen. Each device measures the voices itself for the speaker ring.',
  'Share a screen':
    'Each connection keeps a spare video slot from the start, so a shared screen needs no new offer. The board draws over it.',
  'Take a photo':
    'modern-screenshot captures the visible call as a PNG, with the video and the board. The Android app saves it to Downloads, and no server gets it.',
  'Your name':
    'The name stays in the browser storage and goes to the others in the sealed hello message. A change shows from the next call.',
  'Video background':
    'MediaPipe finds the person on the device, and a canvas draws them over a blur or a picture. That canvas track replaces the camera before it leaves.',
  'Call transcript and summary':
    'One device runs Whisper in the browser, on WebGPU where it can. The lines go to the others over a data channel and stay in IndexedDB. The built-in summarizer of Chrome writes the summary.',
  'Recover stalled media':
    'A health check reads the incoming bytes and frames of each track every 3 seconds. A 15 second stall starts an ICE repair, then a rebuild of that pair.',
  'Shared call titles':
    'The title goes in the sealed signalling with a revision counter. The newest revision wins on each device, and the Worker cannot read it.',
  'Shared documents on the board':
    'PDF.js paints a PDF page and a PowerPoint renderer paints a slide on the device. Page turns and removals go over the control channel.',
  'Board text':
    'A text is a board line with words and one point, so it syncs, erases and undoes like ink. Its font height is a share of the board height, so it keeps its place at any zoom.',
  'Board stamps':
    'A stamp is a board line with one point and a kind, so it syncs, erases and undoes like ink. Its size is a share of the board height, so it keeps its place at any zoom.',
  'Board pages':
    'A blank board takes the page sync id blank, and each page message carries the highest page, so a late joiner learns the page count. Lines keep their page as slide lines do.',
  Colouring:
    'The pictures are closed SVG paths drawn for Farnear. The picture of each page and the colour of each area go over the control channel, last write wins.',
  'Noughts and crosses':
    'Each move carries its number, so a move out of turn or on a taken cell drops on every device. The game state goes to a peer that opens a channel.',
  'YouTube together':
    'The YouTube IFrame Player API loads only once a link is shared, from the no-cookie host. Play, pause and seek go out as one state, last write wins.',
  'Contacts and rooms':
    'Contacts and rooms share one saved list in the browser, each with its kind. A contact name stays on the device, and a room title syncs.',
  'Search and share preview':
    'A Vite plugin prerenders the home page in each of the 9 languages at build time. Another writes the sitemap, and each page carries its preview tags.',
  'Messages in a call':
    'A line goes sealed over the room signalling, apart from the video path. Each device keeps it in IndexedDB and swaps missing lines on the next call.',
  'Reactions and raised hands':
    'Each reaction goes as a sealed message over the room signalling, 3 a second at most. A raised hand rides in the participant state the roster repeats every 5 seconds, so late joiners see it. CSS keyframes draw the rise and the bursts.',
  'Button hints':
    'One shared module shows the bubble after a hover or a long press. A long press shows the name and holds back the tap.',
  'Close Farnear and take back its permissions':
    'The page ends the call and the ring, then asks the Android wrapper to drop its permissions and close. A browser gets the steps to reset them by hand.',
  'Recovering an invitation':
    'A room-code lookup keeps its cancellation state and ignores late answers. A failed clipboard or sharing operation keeps the complete invitation in a selectable field.',
};

export default features;
