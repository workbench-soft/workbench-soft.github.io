import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Camera map':
    "The nightly build turns each camera's timed limits into windows for the next 35 days. The browser picks the window for the current minute.",
  'Search and filter':
    'The page builds an index of suburbs from the camera file and searches it in the browser. No server takes part.',
  'Camera types':
    'Each camera carries its type from the source list. The browser keeps the pick, and the Android app warns only for the types on the map.',
  'Follow me':
    'The page turns the map to the GPS course while the person moves. MapLibre turns the street tiles with its own bearing, which keeps the labels upright.',
  'Camera details':
    'The popup reads the camera file that ships with the site. Each source in the type list carries the link to its official page.',
  'Offline map':
    'A service worker keeps the page, the camera file and up to 500 map tiles on the device. A web manifest lets the browser install it as an app.',
  'Light and dark theme':
    'The theme applies before the page paints. A vector tile style gives the dark map light roads in code.',
  Languages:
    'i18next holds 9 catalogs for the map and the app screens. Android notifications take their text from the Android string files.',
  'Site pages and ads':
    'Next.js writes a static page per state, suburb and camera site at build time. AdSense fills the banner on the website.',
  'Speed badge':
    "Kotlin code matches the GPS position to the OpenStreetMap roads and their limits. Android's activity reports and the rail and runway shapes tell a car from a train or a plane.",
  'Camera warnings':
    'A Kotlin service checks the cameras ahead on the course and speaks about 20 seconds out. The road shapes near each camera tell which side it stands on.',
  'Camera alerts stay ready':
    "Android's activity reports and a 300 m fence around the last parking spot start the drive service. A see-through screen starts it again after a reboot or an update.",
  'Over the limit':
    'The road limits come from OpenStreetMap through Overpass and stay on the phone for 60 days. A Kotlin check speaks after 5 seconds over the limit.',
  'School zones':
    'The timed limits in OpenStreetMap give the zone hours. A list of the published NSW school terms inside the app gives the school days.',
  'Loud warnings':
    'Each sound plays as an alarm on the built-in speaker, and the app raises the volume until the words end. The switches in Settings hand the output back.',
  'Quiet over music':
    'Before each call the app asks Android or iOS whether another app plays sound. A shared rule in Kotlin and Swift then lets every call, real cameras only, or none through.',
  'Streets in the recorded voice':
    'The PC speaks each named road of Australia and New Zealand with edge-tts and puts the clips in Cloudflare R2. The phone fetches the clips of the streets around it and keeps them in its cache.',
  "Author's voice":
    "An open voice model on a PC made the warning words from the owner's own voice. The clips ship inside the app, and Pro unlocks them.",
  'Trip log':
    'Kotlin services record each drive and walk with the speed at each camera. The trips stay in the private storage of the app for 400 days.',
  'Trip line by limit':
    'Each recorded point keeps the speed and the OpenStreetMap limit of the road. The map paints each part of the line from the two.',
  'Trip stats':
    'The app works out the stats on the phone from the points of the trip. A stretch under 20 km/h for 3 minutes or more counts as a jam.',
  'Share a trip':
    'The app sends a thinned route to a Cloudflare Worker, which keeps it in KV under its own id. Stop sharing deletes it there.',
  Distance: 'The digits read the trip totals the drive service stores on the phone. No server takes part.',
  'Turn by turn routes':
    'Valhalla times each pair of stops, and the app tries each order. TomTom picks the roads around the traffic, and a MapLibre navigation library tracks the car.',
  'Route options':
    'The ticks pass walking or no tolls to the route services. Favourites stay on the phone, and Hey Spot matches them by name.',
  'Hey Spot':
    "sherpa-onnx hears the wake words on the phone with no network. Android's speech service hears the rest, and Photon finds the places.",
  'Hey Spot, what street am I on?':
    "The app reads the name and the limit of the OpenStreetMap road under the car. The phone's text to speech says them.",
  'Screen stays on':
    'The Android window of the app asks the system to keep the screen on. It ends when the app goes to the background.',
  'Self-update':
    'The GitHub build asks GitHub Releases for a newer APK and hands it to the Android installer. The Google Play build leaves the update code out.',
  'SpotTheCam Pro':
    'One table on the page sets the free limits, and a counter on the phone keeps the uses with no server. The Kotlin code counts each drive that starts by itself, so the limit holds with the app closed. Google Play Billing sells Pro.',
  'Same app on the iPhone':
    'Capacitor wraps the same site for iOS. Swift ports of the Kotlin drive and route code do the native work, and StoreKit 2 sells Pro.',
  'Recoverable map actions':
    'Map lookup results are tied to the active point. Favourite operations retain their attempted payload and expose retry after failure; suburb options maintain accessible selection state.',
};

export default features;
