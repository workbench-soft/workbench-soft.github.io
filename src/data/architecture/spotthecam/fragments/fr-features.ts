import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Camera map':
    'Le build de nuit change les limites horaires de chaque radar en fenêtres pour les 35 jours à venir. Le navigateur choisit la fenêtre de la minute en cours.',
  'Search and filter':
    'La page construit un index des banlieues à partir du fichier des radars et le cherche dans le navigateur. Aucun serveur n’intervient.',
  'Camera types':
    'Chaque radar porte son type tiré de la liste source. Le navigateur garde le choix, et l’app Android n’alerte que pour les types sur la carte.',
  'Follow me':
    'La page tourne la carte selon le cap GPS quand la personne bouge. MapLibre tourne les tuiles des rues avec son propre angle, et les noms restent droits.',
  'Camera details':
    'La fenêtre lit le fichier des radars livré avec le site. Chaque source de la liste des types porte le lien vers sa page officielle.',
  'Offline map':
    'Un service worker garde la page, le fichier des radars et jusqu’à 500 tuiles sur l’appareil. Un manifeste web permet au navigateur de l’installer comme une app.',
  'Light and dark theme':
    'Le thème s’applique avant que la page se dessine. Un style vectoriel donne des routes claires à la carte sombre dans le code.',
  Languages:
    'i18next tient 9 catalogues pour la carte et les écrans de l’app. Les notifications Android prennent leur texte dans les fichiers de chaînes Android.',
  'Site pages and ads':
    'Next.js écrit au build une page statique par État, banlieue et radar. AdSense remplit la bannière sur le site.',
  'Speed badge':
    'Du code Kotlin relie la position GPS aux routes OpenStreetMap et à leurs limites. Les rapports d’activité d’Android et le tracé des voies ferrées et des pistes distinguent la voiture du train ou de l’avion.',
  'Camera warnings':
    'Un service Kotlin cherche les radars devant sur le cap et parle environ 20 secondes avant. Le tracé des routes près du radar dit de quel côté il se trouve.',
  'Camera alerts stay ready':
    'Les rapports d’activité d’Android et une zone de 300 m autour du dernier stationnement lancent le service de conduite. Un écran transparent le relance après un redémarrage ou une mise à jour.',
  'Over the limit':
    'Les limites viennent d’OpenStreetMap via Overpass et restent 60 jours sur le téléphone. Un contrôle Kotlin parle après 5 secondes au-dessus de la limite.',
  'School zones':
    'Les limites horaires d’OpenStreetMap donnent les heures de la zone. Une liste des trimestres scolaires publiés de NSW dans l’app donne les jours d’école.',
  'Loud warnings':
    'Chaque son joue comme une alarme sur le haut-parleur intégré, et l’app monte le volume jusqu’à la fin des mots. Les interrupteurs des réglages rendent la sortie au téléphone.',
  'Quiet over music':
    'Avant chaque annonce, l’app demande à Android ou iOS si une autre app joue du son. Une règle commune en Kotlin et Swift laisse alors tout passer, seulement les vrais radars, ou rien.',
  'Streets in the recorded voice':
    'Le PC prononce chaque rue d’Australie et de Nouvelle-Zélande avec edge-tts et met les clips dans Cloudflare R2. Le téléphone télécharge les clips des rues autour de lui et les garde en cache.',
  "Author's voice":
    'Un modèle vocal ouvert sur un PC a créé les mots d’alerte à partir de la voix de l’auteur. Les clips sont dans l’app, et Pro les débloque.',
  'Trip log':
    'Des services Kotlin enregistrent chaque trajet et chaque marche avec la vitesse à chaque radar. Les trajets restent 400 jours dans le stockage privé de l’app.',
  'Trip line by limit':
    'Chaque point enregistré garde la vitesse et la limite OpenStreetMap de la route. La carte colore chaque morceau de la ligne à partir des deux.',
  'Trip stats':
    'L’app calcule les chiffres sur le téléphone à partir des points du trajet. Un passage sous 20 km/h pendant 3 minutes ou plus compte comme un bouchon.',
  'Share a trip':
    'L’app envoie un itinéraire allégé à un Cloudflare Worker, qui le garde dans KV sous son propre id. Arrêter le partage l’y supprime.',
  Distance:
    'Les chiffres lisent les totaux que le service de conduite garde sur le téléphone. Aucun serveur n’intervient.',
  'Turn by turn routes':
    'Valhalla chronomètre chaque paire d’arrêts, et l’app essaie chaque ordre. TomTom choisit des routes qui évitent le trafic, et une bibliothèque de navigation MapLibre suit la voiture.',
  'Route options':
    'Les cases passent la marche ou le refus des péages aux services d’itinéraire. Les favoris restent sur le téléphone, et Hey Spot les reconnaît par leur nom.',
  'Hey Spot':
    'sherpa-onnx entend les mots d’éveil sur le téléphone sans réseau. Le service vocal d’Android entend la suite, et Photon trouve les lieux.',
  'Hey Spot, what street am I on?':
    'L’app lit le nom et la limite de la route OpenStreetMap sous la voiture. La synthèse vocale du téléphone les prononce.',
  'Screen stays on':
    'La fenêtre Android de l’app demande au système de garder l’écran allumé. La demande cesse quand l’app passe en arrière-plan.',
  'Self-update':
    'Le build GitHub demande à GitHub Releases un APK plus récent et le passe à l’installeur Android. Le build Google Play laisse de côté le code de mise à jour.',
  'SpotTheCam Pro':
    'Une table dans la page fixe les limites gratuites, et un compteur sur le téléphone garde les utilisations sans serveur. Le code Kotlin compte chaque trajet qui démarre seul, donc la limite tient app fermée. Google Play Billing vend Pro.',
  'Same app on the iPhone':
    'Capacitor emballe le même site pour iOS. Des portages Swift du code Kotlin de conduite et d’itinéraire font le travail natif, et StoreKit 2 vend Pro.',
  'Recoverable map actions':
    'Les résultats d’adresse sont liés au point actif. Les opérations sur les favoris conservent leurs données pour réessayer ; les suggestions de lieux exposent un état de sélection accessible.',
};

export default features;
