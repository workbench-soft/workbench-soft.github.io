import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications garde des rappels ponctuels pour les 7 prochains jours, planifiés depuis l’index par la tâche de fond. Un voyage à l’étranger ce jour-là choisit l’année.',
  Memories:
    'Une requête sur une table de comptes de photos par jour trouve chaque année avec des photos à cette date. Des déclencheurs tiennent ces comptes, donc les lignes de fichiers restent de côté.',
  Trips:
    'L’app découpe les suites de jours à l’étranger dans les comptes par jour. Le lien du voyage ouvre les photos du premier au dernier jour. Ajoutez un ancien lieu de résidence et ses dates dans Réglages, Domicile. Memories utilise ce lieu pour repérer les voyages de cette période. L’application interroge sa base de lieux hors ligne et applique le domicile correspondant à la date de chaque photo. Les téléphones d’une même galerie NAS partagent ces réglages via WebDAV.',
  Photos:
    'FlashList dessine les vignettes à l’écran et un écran plus loin. Chaque vignette montre la petite miniature EXIF, en cache sur le téléphone.',
  'Filter by place':
    'La recherche de lieux lit les pays et les lieux dans les comptes par jour. Les choix deviennent une condition de plus dans chaque requête de galerie.',
  'Camera and drone shots':
    'Le modèle EXIF ou le nom du fichier décide pendant la synchro entre téléphone, appareil et drone. L’index le garde pour chaque fichier.',
  'Tile size':
    'Un gestionnaire de pincement règle 1 à 6 vignettes par ligne. Une seule valeur enregistrée pilote chaque grille.',
  'Send many photos at once':
    'L’app copie la sélection dans son cache, 3 à la fois. Un petit module natif la passe d’un coup à la feuille de partage du système.',
  'Share an album by link':
    'L’app écrit un fichier d’album sur le NAS en WebDAV. Un serveur Node du NAS le montre via Tailscale Funnel, avec des aperçus faits par sharp.',
  'Memories in the browser':
    'Un serveur Node du NAS sert la version web et relaie WebDAV sur la même adresse. Tailscale Serve le garde dans le tailnet.',
  Organize:
    'Chaque carte lance une tâche : le tri de l’appareil photo, l’envoi ou la libération de place. Les règles de dossiers en Rust prévoient dossier et nom avant chaque déplacement. Sur Android, une file d’écriture commune empêche le tri et le transfert de modifier les mêmes fichiers simultanément. Les cartes affichent la progression de l’étape ou un indicateur indéterminé et conservent le résultat. L’arrêt coupe tout de suite les lectures en cours, et un changement déjà envoyé au NAS se termine en arrière-plan. Quand le NAS ne répond plus, la tâche se met en pause sur son fichier.',
  'Synced photos stay for a chosen time':
    'L’index note la fin de chaque envoi. Une fois la durée choisie écoulée, une tâche de fond revérifie la copie sur le NAS, puis supprime le fichier du téléphone.',
  'Import from Google Photos':
    'L’API Picker de Google Photos ne montre que les éléments choisis par la personne. L’app les télécharge dans le dossier de l’appareil photo et l’envoi les reprend.',
  'Sort picked photos on the NAS':
    'Les règles de dossiers en Rust prévoient un nouveau dossier et un nom par fichier. Un MOVE WebDAV l’y place et l’index du téléphone suit aussitôt. Dans la vérification, l’ancien chemin est rouge et le nouveau vert. Pendant le tri, l’en-tête Organiser affiche les dossiers source. Le tri d’un mois regroupe les dossiers comme 2025/5 et 2025/05 dans 2025/05. Le tri regroupe les villes et les collections des anciens exports dans un dossier par voyage. Les copies numérotées d’un album sont fusionnées.',
  Viewer:
    'expo-image affiche la photo complète par-dessus la miniature en cache. expo-video diffuse les vidéos du NAS par requêtes de plage.',
  'Connect to the NAS':
    'Une recherche mDNS liste les appareils du Wi-Fi, et une sonde trouve le port WebDAV. La connexion reste dans le stockage sécurisé du téléphone.',
  'Photos away from home':
    'Une sonde de l’adresse maison part au démarrage et à chaque changement de réseau. Sans réponse l’app passe à l’adresse Tailscale.',
  'Sync progress':
    'Le bandeau lit l’état de la synchro en direct sur le téléphone. La partie NAS vient d’un fichier d’état que l’indexeur écrit chaque minute.',
  'Mobile data':
    'Une seule vérification garde chaque tâche NAS sur les données mobiles. La réponse enregistrée la laisse tourner ou la fait attendre le Wi-Fi.',
  'Index from the NAS':
    'Un conteneur Node du NAS lit les en-têtes sur son propre disque et écrit un fichier d’index à côté des photos. Le téléphone le télécharge et ajoute les lignes qui lui manquent.',
  'Move the index to a new phone':
    'SQLite copie la partie NAS de l’index dans un seul fichier pour la feuille de partage. Le nouveau téléphone attache ce fichier et y copie ses lignes.',
  Language:
    'i18next tient les 9 catalogues, et expo-localization lit la langue du téléphone. Un choix dans les réglages l’emporte et replanifie les rappels.',
  Theme:
    'Une palette tient un jeu de couleurs claires et un jeu sombre. Les écrans la lisent par un hook qui suit le téléphone ou le choix enregistré.',
  'Ads and remove ads':
    'Google Mobile Ads affiche les bannières AdMob et la pub plein écran après le consentement. expo-iap vend Supprimer les pubs via Google Play.',
};

export default core;
