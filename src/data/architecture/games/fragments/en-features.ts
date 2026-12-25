import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Rooms by link':
    'The Worker maps each room code to its own Durable Object. A random token in the browser stands for the player, and the room keeps only its hash.',
  'Kids mode':
    "The browser's speech engine reads each word aloud. The kids word list pairs 80 words with a picture in each of the 9 languages.",
  'Guess the drawing':
    'The room object picks the word and checks each guess on the server. Alarms end each turn, and the score follows the guess speed.',
  'Drawing telephone':
    'The room passes each phrase and drawing to the next player on a timer. Each story lands in the room storage for the album.',
  'Clue duel':
    'The room deals a shared board of 12 words and 2 secret words per team. The server scores own words and stolen words apart.',
  'Drawing tools':
    'The canvas painter turns each stroke into actions on a fixed grid. The room sends them to the other players every 80 ms, and undo drops the last action.',
  Languages:
    'The room app holds its text in 9 locale files, and the word lists come in 9 languages. Astro builds the pages in English and Russian.',
  Ads: 'AdSense places the banner on the website pages. In the apps the AdMob plugin for Capacitor shows it, after the consent form where the law asks.',
  'Android and iOS apps':
    'Capacitor wraps the built pages into native apps that load them from local files. The apps open their sockets on the games Worker.',
  'Party look':
    'Shared CSS sets the night glow, the light pastels and a colour per game. The motion stops under the reduced motion setting.',
  'Kinetic first-run choices':
    'The starter opens guided practice, campaign or a private editable workshop; explicit project links bypass it. Failed workshop creation preserves the previous design. The menu renders after the interface language loads. Campaigns and Challenges request mission data when opened.',
  'Kinetic sound mixer':
    'Each of the five campaigns has its own rotating playlist from 48 recordings. The menu and free workshop retain their playlists. Use the note button or slider to mute or adjust music.',
  'Kinetic friction clutches':
    'The physics engine caps the transmitted torque per belt at the clutch shaft; overload permits slip and disengagement removes the coupling.',
  'Kinetic mechanical parts':
    'Planck fixtures define the passage openings, and native joints keep spring bumper travel bounded.',
  'Kinetic saved part groups':
    'Blueprints store group membership alongside parts and connections. Group edits use the same saved revisions and Undo and Redo as other shared edits.',
  'Kinetic 2D and 3D worlds':
    'The menu creates a blueprint with the chosen space. Badges read mission metadata or the active blueprint; the fork API uses the matching design schema version. Axis handles project the pointer ray onto one world axis and reuse validated move and undo. A fixed-step countdown drives spatial delay relays; snapshot v3 restores the remaining ticks. A SET/RESET latch reuses the saved active flag and SET provenance. A pulse button stores its remaining samples in the per-part switch byte. Solved Rapier contacts supply the normal load for friction along the oriented conveyor surface. The tick-register snapshot stores its pending sample alongside its current output. Snapshot v4 restores the clock phase and the stateful circuit memory. Electrical signals drive the angular velocity of supported kinematic motors around their local axle. The Rapier contact filter follows the marked shelf face. Rapier ray casts update optical receivers for the next circuit tick. Switched transmission rotors apply their torque limit through their revolute joint. Spatial transmission links check coplanar parallel axles and transfer torque at the ratio set by the radii.',
  'Kinetic on a phone':
    'The editor sizes its panels from the space around the board, so the strip, the goals and the controls never cover each other. A second finger or a turned phone cancels an unfinished move without an entry in Undo.',
};

export default features;
