import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap sells the product through Google Play and the App Store. One module checks the purchase before each locked feature opens. A counter on the phone keeps the 5 free searches of the calendar month, and the People list marks the 3 people with the most photos as free.',
  'Desktop sorter':
    'A Tauri app with a Rust backend sorts a folder on the computer. It links the same folder rules crate as the phone.',
  Archive:
    'The month list reads the photo counts per day, which triggers keep up to date. A tap queries the files of that month by capture time.',
  'Trip list and places map':
    'The trip list joins trips abroad with road trips found in the counts per day. Leaflet in a WebView draws the map from photo counts per small grid cell. Trips abroad appear on separate tiles by country, even when their dates overlap.',
  People:
    'A Rust engine on the NAS groups faces with YuNet and SFace. The phone downloads the result and writes names and merges back to the NAS. The NAS publishes a separate face-group similarity score and samples video frames. The app can unassign several uncertain matches in one WebDAV edit. Adjust the confidence cutoff, hold to select a range, and use the scrollbar to jump through long reviews. Face frames leave room around each face. Thumbnails show saved names in small labels. Show or hide them with one setting across views. Tap a frame and confirm to remove a wrong assignment. Full photos also show ages at capture when available.',
  'Journal about a person':
    "Each person has a JSON file on the NAS, written with If-Match so two apps can add notes. Picked media upload beside it, the day's photos come from the face groups, and a Cloudflare Worker rewrites Google Doc notes and sends app edits back.",
  'Search by what a photo shows':
    'The face engine on the NAS also runs the image side of CLIP on each photo and keeps its best labels out of 362. The phone downloads them and joins them with faces and places.',
  'Event folders in any file browser':
    'A Node container on the NAS reads the tags in folder names each night and makes symlinks to them. Samba follows the links, so an SMB client sees plain folders.',
  'Indexing progress page':
    'The face engine and the indexer write status files on the NAS. A Node server turns them into a live page with server-sent events.',
  'Albums about a person':
    'The album file holds the person, the birth date and the notes. The album server on the NAS lays the photos out by year of age.',
  'Turn a photo':
    'The face engine tries each photo turned by 90, 180 and 270 degrees. The phone sets the EXIF orientation and swaps the file on the NAS after a check.',
  'Edit a photo':
    'Konva runs the editor inside an Expo DOM component. Save copy writes a JPEG to the phone and the NAS, and Save replaces the file after a byte check.',
  'Draw a new picture':
    'The same Konva editor opens on a blank sheet. Save writes the drawing to the phone and to the NAS by the upload rules.',
  'Photos on the phone':
    'A local Expo module in Kotlin lists the camera folder through a one time grant. Its files join the same index as the NAS files.',
  Settings:
    'Small values sit in the key value store of expo-sqlite and load at start. The NAS password sits in the secure store.',
  'Duplicates on the NAS':
    'The index groups NAS files by capture time and size. The optional NAS indexer uses SHA-256 to check the contents. WebDAV can compare the file bytes when the indexer is unavailable.',
  Updates:
    'A shared update package reads the latest GitHub release and opens the Android installer. The Google Play build swaps it for empty stubs.',
  'Light, blur and fonts':
    'Konva filters run the colour sliders, then a box blur blended around an ellipse or a strip. Each caption keeps its font family.',
  'On the iPhone':
    'Files for iOS swap the Android modules for Photos library, URLSession and App Store versions. The folder rules run as a Rust XCFramework through Swift.',
  'Keep selected phone copies during cleanup':
    'The review holds selected verified paths separately from the NAS preview. Confirmation forwards only those paths to the existing final verification and removal safeguards.',
  'Recover public album media':
    'The browser viewer tracks the active media request and restores opener focus on close. A stale response is ignored; retry and download remain explicit actions.',
};

export default advanced;
