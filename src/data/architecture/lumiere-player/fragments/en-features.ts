import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'USB folders open through the Android file system, and libVLC browses the SMB shares. The saved NAS list stays on the device, out of Android backup. The reversible tree update stores a separate snapshot of expanded folder IDs and focus in device preferences (Android) or local storage (webOS and desktop). It restores only those branches and guards pending playback-driven reveals. If the target is absent from a cached tree, its listing is refreshed once. The iPhone Music screen derives a temporary Playing row from the active queue without changing the library. The next release prunes the live expanded folder IDs to the selected ancestor chain, preventing a late listing from reopening a closed branch.',
  'Compact lists':
    'Only the rows near the screen exist, on Android through ListView and on the page through a virtual list. A switch gives those rows their new height in place, so no picture loads again. The focused row, or the first one in view, keeps its place on the screen. Compact uses 4 dp above and below Android file names. On desktop the virtual list reserves 64 px per file and keeps the search field at 76 px.',
  Queue:
    'The home button presses the queue button of the music bar, so the queue has one way to open. The list draws only rows near the screen, tested with 100,000 songs. Closing it returns the focus to the button that was pressed.',
  'Play next and Add to queue':
    'Each queued song carries a mark and its own identity, so the same song can sit in the queue twice. The next queued song goes to the end of the marked run after the current one. Shuffle moves only songs without a mark. The player item stays, so playback does not restart.',
  'List item context menus':
    'Android and the shared webOS/desktop page build actions from the selected row identity, not the active player item. Playback, properties and supported copy, queue and favorite actions stay tied to that row. Only desktop uses the native service to reveal the selected file in Explorer or Finder.',
  Resume: 'The player looks up the saved position by file.',
  ...playback.en,
  'Subtitles and audio':
    'libVLC lists the embedded tracks and the subtitle files in the folder. Text subtitles read as UTF-8, or as Windows-1251 when they are not.',
  Controls:
    'The audiobook player has labelled ±5/10/30 s seek controls, separate chapter Previous/Next buttons and previous/next book actions. Chapter and book changes ask for confirmation; time jumps are immediate. Android bounds time seeks to the current chapter and keeps whole-book progress read-only; the shared webOS/desktop player uses the same chapter and book navigation. A queue module keeps play order, shuffle and repeat. Android saves music shuffle, repeat and audio speed in SharedPreferences; audiobook queues temporarily turn shuffle and repeat off without overwriting saved music modes. iOS stores shuffle, repeat and book speed in UserDefaults; webOS and desktop store modes, speed and local volume in localStorage. Local player volume is separate from system volume.',
  Updates:
    'At launch the APK reads the newest release on GitHub and downloads a newer APK. The Android installer then asks the person to confirm.',
  Ads: 'AdMob shows the banner on a phone after Google’s consent form. One check hides it after a Remove ads or Pro purchase, and a TV shows none.',
  Languages:
    'Android string resources hold the 9 languages. The AppCompat language API applies the pick from Settings, or the device language.',
  'Touch on a phone':
    'A gesture layer over the video turns taps and drags into skips, scrubs, brightness and volume. The TV remote passes over that layer.',
  'Panel buttons':
    'The picked set stays in the player preferences on the device. The player builds its button row from that set, and libVLC scales the picture. Android filters the saved panel selection; the shared webOS and desktop page filters the controls mounted in the toolbar. The popup is anchored to its trigger and dismisses without activating underlying controls. While the film controls are hidden, press the remote’s OK button or Enter to pause or resume. The on-screen Back button appears with the paused controls. Use it or the remote’s Back button to return to the list.',
  'Sponsor skip':
    'The player reads the SponsorBlock chapters in the file, or asks the SponsorBlock API by a hash of the video ID. libVLC then jumps over each segment.',
  'Phone speaker':
    'A silent audio track that prefers the built-in speaker pulls the libVLC sound with it. A check each second sends a silent Bluetooth back to the speaker.',
  Look: 'Plain Android Views built in code share one set of colours, type and the focus pill. In the Lumière logo, the play symbol splits white light into the colours of the app icon.',
  'Music library':
    'A WorkManager job walks each folder and reads the tags through libVLC. The songs go into SQLite on the device, out of Android backup.',
  'Music player':
    'A Media3 session plays the songs over libVLC with no video. It draws the notification and the lock screen controls, and the bar follows it on each screen. Android combines audio focus and recording metadata, not audio or app identities. Recognizers using the shared wake listener’s 16 kHz mono format rely on audio focus.',
  'MusicBrainz and YouTube':
    'MusicBrainz names the songs, artists and albums. yt-dlp runs in Python through Chaquopy and plays their sound from YouTube, in the GitHub APK.',
  Audiobooks:
    'The scan groups audio files into books using OPF metadata, tags and folder names. Android BookScreen and the shared webOS/desktop book player show the cover, chapter list and whole-book progress. Embedded chapter markers are used when available; otherwise each audio file is a chapter. The chapter timeline seeks only within the current chapter; the whole-book progress indicator is read-only. Previous/next chapter and book actions require confirmation, and saved positions resume. On Android and Google TV, late chapter markers update the list without restarting playback. On Android, Google TV, webOS and desktop, the single current chapter row does not rewind the book when selected. On Android, Google TV, LG webOS and desktop, Audiobooks opens by author. All books includes titles whose author is unknown.',
  'Video library':
    'The scan keeps only the path of each video in SQLite. A parser reads the show, season and episode from the names, and Wikidata adds their other names. The phone reads and writes the film facts of the LG TV in a file beside the films on the NAS, over SMB with smbj.',
  'Find tabs':
    'The player bar sends an Android link with the artist and title to Guitar Upscale. The button shows only when Android finds that app.',
  'Google Play build':
    'A second build type drops the self-updater, all files access and the online module. Google Play then updates it.',
  'Voice commands':
    'sherpa-onnx hears Hey Lumi on the phone, and Android speech recognition takes the command. A matcher finds the song, book or video, and text to speech answers.',
  'Online music':
    'The online module runs yt-dlp in Python through Chaquopy. MusicBrainz names the songs and YouTube gives the sound, in the GitHub APK on a 64-bit phone.',
  'Lumiere Pro':
    'Google Play Billing sells one Pro product, and the app asks Google Play at each start. One check in the app opens the voice features and hides the banner.',
  'LG Magic Remote voice controls':
    'The player reads dictated search text and cancels pending requests when the track changes.',
  'Desktop voice controls':
    'With your consent, the browser transcribes speech. Only the main frame can access the microphone.',
  'LG webOS app':
    "A web page in TypeScript plays through the TV's own video player. A Node service in the same webOS package lists USB sticks and the NAS over WebDAV, and streams the files to the page.",
  'Optional library setup and NAS finder':
    "NasFind knocks on port 445 across the TV's /24 network and asks NetBIOS for each name. The login lists the shares through libVLC, and Library folders keeps a kind per folder in SharedPreferences.",
  'Windows and Mac app':
    'Electron runs the webOS page and its Node service unchanged. The page loads from its own lumiere:// origin, and the service lists the home folder and drives in place of USB sticks.',
  'Windows notification area':
    'The Windows desktop shell keeps playback alive after its window closes. The notification-area icon toggles playback and its menu opens the window or quits the app.',
  'iPhone app':
    'The iOS 17+ client is native SwiftUI and AVFoundation. It browses security-scoped folder bookmarks, persists local playback positions, supports lock-screen audio and ships localized voice commands plus opt-in Hey Lumi.',
  'Continue Watching':
    'Recent builds its rows from saved playback history. Android Views and the shared webOS and desktop page use the design system’s single-open Accordion. The newest group opens first. A type filter shows a flat list.',
  'Film look':
    "A grain layer drawn above the video costs the decoder nothing, so HDR and hardware decoding stay. On Android 12 and newer the player passes the film's frame rate to Surface.setFrameRate.",
  'Caught songs':
    'A receiver in the GitHub APK checks that SongCatcher sent the catch, then saves it in liked-songs.db. A song the folders hold points at its file, and another keeps its YouTube address.',
  'Titles of films, series and books':
    'The film lookup asks Wikidata for the Russian and English title and the year. One function per app builds the line: Titles.label on Android, titleLine on webOS.',
  'Library scan':
    'Each library folder is a job with a phase. One function turns the jobs into the share done and the time left: ScanProgress.kt on Android and scan-progress.ts on webOS, with the same tests. Folders group by device, and 3 groups run at once. A folder refresh reads the selected subtree and keeps cached entries if a listing fails.',
  'Play all and Shuffle all on a folder':
    'FolderPlay.kt on Android and folder-play.ts on webOS walk the folder and each folder inside it, depth first, in the order of the tree. Songs go to the music queue and videos to the video queue, with shuffle set first.',
  'Breadcrumbs and one level up or down':
    'CrumbTrail.kt on Android and crumbs.ts on webOS pick the crumbs to show: each one up to 4, else the first, an ellipsis and the last two. Each screen keeps the row to focus when it goes one level up.',
  'Lumiere as the default player':
    'OpenActivity on Android takes each video and music file and passes the read grant to the player. On the desktop the installer registers the types, and the page takes the file once from /luna/opened and plays it from its own folder. On Android, Lumiere scrolls to the song in its album or artist list. If the song is outside the library, Lumiere shows its folder under Devices. Files opened from Explorer or Finder always appear in their folder under Devices.',
  'Four home destinations and a content filter':
    'Destination and media-type filter are independent state. Device folder traversal keeps matching files and their ancestor folders, and the filter also scopes Play all and Shuffle all. The destination and content-type selectors are separate outlined controls with an 8-unit gap; focus remains distinct from selection. Films, Series, Cartoons, Music and Audiobooks start in ascending order by the names on screen. Each library remembers its sort direction.',
  'Filter this list':
    'Android takes each label from the list adapter, and the shared webOS and desktop page takes it from the row. Both keep the rows whose label contains each typed word, in any letter case. The check runs in short batches, so a long list stays responsive. Choosing a match runs the action of the original row. Search across libraries is separate and reads the local index.',
  'Headset seeking':
    'Bluetooth and system Next/Previous switch songs once per press during music, and seek within the current audiobook or film. Explicit Fast Forward/Rewind always seek. The shared seek policy maps delivered directional media commands to short or accelerating steps, stops repeating on release and keeps the fixed preference in settings. Choose Auto, 5, 10 or 30 seconds directly in More actions.',
};

export default features;
