import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications holds one-off reminders for the next 7 days, planned from the index by the background task. A trip abroad on that day wins the year.',
  Memories:
    'A query over a table of photo counts per day finds each year with photos on this date. Triggers keep that table counted, so it skips the file rows.',
  Trips:
    'The app cuts runs of days abroad out of the counts per day. The trip link opens the photos from the first day to the last. In Settings, Home, add a place and the dates you lived there. Memories uses that home when it finds trips during those dates. The app searches its offline place database and applies the home for each photo date. Phones using the same NAS gallery share the settings in one WebDAV document.',
  Photos:
    'FlashList draws the tiles on screen and one screen ahead. Each tile shows the small EXIF thumbnail, cached on the phone.',
  'Filter by place':
    'The place search reads the countries and places from the counts per day. The picks become one more condition on each gallery query.',
  'Camera and drone shots':
    'The EXIF model or the file name decides phone, camera or drone during the sync. The index keeps that per file.',
  'Tile size': 'A pinch handler sets 1 to 6 tiles per line. One saved value drives each grid.',
  'Send many photos at once':
    'The app copies the picks into its cache, 3 at a time. A small native module hands them to the system share sheet in one go.',
  'Share an album by link':
    'The app writes an album file to the NAS over WebDAV. A Node server on the NAS shows it through Tailscale Funnel, with previews made by sharp.',
  'Memories in the browser':
    'A Node server on the NAS serves the web build and passes WebDAV on the same address. Tailscale Serve keeps it inside the tailnet.',
  Organize:
    'Each card runs one job: the camera sort, the upload or the free up. The Rust folder rules plan each folder and name before a file moves. On Android, a shared phone writer queue prevents sorting and transfer from changing the same files simultaneously. Each card shows counted stage progress or an indeterminate indicator, and keeps the outcome. Stop cuts open reads at once, and a change already sent to the NAS finishes in the background. When the NAS stops answering, the job pauses on its file.',
  'Synced photos stay for a chosen time':
    'The index notes when each upload ended. Once the chosen time is over, a background task checks the NAS copy again and only then deletes the phone file.',
  'Import from Google Photos':
    'The Google Photos Picker API shows only the items the person picks. The app downloads them into the camera folder, and the upload takes them on.',
  'Sort picked photos on the NAS':
    'The Rust folder rules plan a new folder and name per file. A WebDAV MOVE puts it there, and the phone index follows at once. The review shows old paths in red and new paths in green. While it runs, the Organize header names the source folders. Sorting a month combines folders such as 2025/5 and 2025/05 under 2025/05. Sorting old trip exports puts cities and collections inside one trip folder and merges numbered album copies.',
  Viewer:
    'expo-image shows the full photo over the cached thumbnail. expo-video streams videos from the NAS with range requests.',
  'Connect to the NAS':
    'An mDNS search lists the devices on the Wi-Fi, and a probe finds the WebDAV port. The login stays in the secure store of the phone.',
  'Photos away from home':
    'A probe of the home address runs at start and on each network change. With no answer the app turns to the Tailscale address.',
  'Sync progress':
    'The banner reads the live sync state on the phone. The NAS part comes from a status file the indexer writes each minute.',
  'Mobile data':
    'One check guards each NAS job on mobile data. The saved answer lets the job run or makes it wait for Wi-Fi.',
  'Index from the NAS':
    'A Node container on the NAS reads the headers from its own disk and writes an index file beside the photos. The phone downloads it and merges the rows it lacks.',
  'Move the index to a new phone':
    'SQLite copies the NAS part of the index into one file for the share sheet. The new phone attaches that file and copies its rows in.',
  Language:
    'i18next holds the 9 catalogs, and expo-localization reads the phone language. A pick in Settings wins and plans the reminders again.',
  Theme:
    'One palette holds a light and a dark set of colours. The screens read it through a hook that follows the phone or the saved pick.',
  'Ads and remove ads':
    'Google Mobile Ads shows the AdMob banners and the full screen ad after consent. expo-iap sells the Remove ads purchase through Google Play.',
};

export default core;
