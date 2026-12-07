import type { Arch } from '../types';
import design from './fragments/en-design';
import features from './fragments/en-features';

const arch: Arch = {
  summary:
    'One Kotlin app for Android phones and Google TV plays files from the phone, a USB stick or an SMB share on libVLC. The libraries and the places stay on the device in SQLite, and the APK from GitHub adds online music.',
  parts: [
    {
      name: 'Kotlin and Android Views',
      role: 'the screens for the remote and for touch, in one app for the phone and the TV.',
    },
    { name: 'libVLC', role: 'plays the video and the music, reads the tags and browses the SMB shares.' },
    { name: 'SQLite', role: 'the positions, the music, book and video libraries, and the place in each book.' },
    {
      name: 'Media3',
      role: 'the music session with the notification, the lock screen controls and the Bluetooth buttons.',
    },
    { name: 'WorkManager', role: 'scans the music, book and video folders in the background.' },
    { name: 'sherpa-onnx', role: 'the keyword spotter that hears Hey Lumi on the phone.' },
    {
      name: 'Chaquopy and yt-dlp',
      role: 'the online module with MusicBrainz names and YouTube sound, in the GitHub APK only.',
    },
    { name: 'Google Play Billing and AdMob', role: 'the Pro and Remove ads purchases, and the banner on a phone.' },
  ],
  flow: [
    'The person adds a phone folder, a USB stick or an SMB share.',
    'A background scan reads the names and tags into SQLite on the device.',
    'The home screen lists the files, the songs, the books and the videos.',
    'A tap, a remote key or a voice command picks what plays.',
    'libVLC plays it, and the app saves the place as it goes.',
  ],
  links: [
    { to: 'guitar-upscale', text: 'Find tabs opens Guitar Upscale on the song that plays, through an Android link.' },
    { to: 'spotthecam', text: 'Hey Lumi shares the microphone with Hey Spot, so both phrases work at once.' },
    { to: 'keeppad', text: 'Hey Lumi uses the same keyword model as Hey Keep and shares the microphone with it.' },
    { to: 'GitHub', text: 'The APK and its updates come from GitHub releases.' },
    { to: 'Google Play', text: 'The Play build, its updates and the Pro and Remove ads purchases.' },
  ],
  design,
  features,
};

export default arch;
