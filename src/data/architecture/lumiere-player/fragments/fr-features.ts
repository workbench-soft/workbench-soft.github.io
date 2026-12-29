import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'Les dossiers USB s’ouvrent par le système de fichiers d’Android, et libVLC parcourt les partages SMB. La liste des NAS reste sur l’appareil, hors de la sauvegarde Android. La mise à jour de l’arborescence conserve séparément les identifiants des dossiers ouverts et le focus dans les préférences (Android) ou le stockage local (webOS et ordinateur). Elle restaure uniquement ces branches et ignore les demandes d’ouverture obsolètes liées à la lecture. Si la cible manque dans l’arborescence en cache, la liste est actualisée une fois. Sur iPhone, la ligne de lecture temporaire provient de la file active, sans modifier la bibliothèque. La prochaine version limite les identifiants des dossiers ouverts au chemin sélectionné ; un chargement tardif ne rouvre donc pas une branche fermée.',
  'Compact lists':
    'Seules les lignes proches de l’écran existent, sur Android avec ListView et sur la page avec une liste virtuelle. Le changement donne à ces lignes leur nouvelle hauteur sur place, donc aucune image n’est rechargée. La ligne active, ou la première visible, garde sa place. Sur Android la vue compacte laisse 4 dp au-dessus et au-dessous du nom de fichier. Sur ordinateur la liste virtuelle réserve 64 px par fichier et 76 px au champ de recherche.',
  Queue:
    'Le bouton de l’accueil actionne celui de la barre de musique, donc la file s’ouvre d’une seule façon. La liste ne dessine que les lignes proches de l’écran, testée avec 100 000 titres. À la fermeture, le focus revient au bouton utilisé.',
  'Play next and Add to queue':
    'Chaque titre ajouté porte une marque et sa propre identité, donc un même titre peut figurer deux fois dans la file. Le suivant se place à la fin du groupe marqué, après le titre en cours. La lecture aléatoire ne déplace que les titres sans marque. L’élément du lecteur reste en place, donc la lecture ne redémarre pas.',
  'List item context menus':
    'Android et la page commune webOS/ordinateur construisent les actions à partir de l’identité de la ligne sélectionnée, et non de l’élément en cours de lecture. La lecture, les propriétés et les actions prises en charge de copie, de file d’attente et de favoris restent liées à cette ligne. Seule la version ordinateur utilise le service natif pour afficher le fichier sélectionné dans l’Explorateur ou le Finder.',
  Resume: 'Le lecteur retrouve la position enregistrée pour le fichier choisi.',
  ...playback.fr,
  'Subtitles and audio':
    'libVLC liste les pistes intégrées et les fichiers de sous-titres du dossier. Les sous-titres texte se lisent en UTF-8, sinon en Windows-1251.',
  Controls:
    'Le lecteur pilote les sauts et la vitesse dans libVLC ; un module de file conserve l’ordre, l’aléatoire et la répétition. Le lecteur de livres audio propose des sauts libellés de ±5/10/30 s, des boutons distincts de chapitre précédent/suivant et des actions livre précédent/suivant. Les changements de chapitre ou de livre demandent confirmation ; les sauts temporels sont immédiats. Android limite les sauts au chapitre courant et garde la progression du livre entier en lecture seule ; le lecteur partagé webOS/ordinateur utilise la même navigation. Android enregistre l’aléatoire, la répétition et la vitesse audio dans SharedPreferences ; les files de livres désactivent temporairement l’aléatoire et la répétition sans écraser les modes musicaux enregistrés. iOS enregistre l’aléatoire, la répétition et la vitesse des livres dans UserDefaults ; webOS et ordinateur enregistrent les modes, la vitesse et le volume local dans localStorage. Le volume local du lecteur est distinct du volume système.',
  Updates:
    'Au lancement, l’APK lit la dernière version sur GitHub et télécharge un APK plus récent. L’installateur Android demande ensuite de confirmer.',
  Ads: 'AdMob montre la bannière sur le téléphone après le formulaire de consentement de Google. Un seul test la masque après un achat Pro ou Supprimer les pubs, et la TV n’en montre pas.',
  Languages:
    'Les ressources de texte Android portent les 9 langues. L’API de langue d’AppCompat applique le choix des réglages ou la langue de l’appareil.',
  'Touch on a phone':
    'Une couche de gestes sur la vidéo change les touchers et les glissés en sauts, recherche, luminosité et volume. La télécommande de la TV passe par-dessus cette couche.',
  'Panel buttons':
    'Le choix reste dans les préférences du lecteur sur l’appareil. Le lecteur construit sa rangée de boutons à partir de ce choix, et libVLC met l’image à l’échelle. Android filtre la sélection enregistrée ; la page commune webOS et ordinateur filtre les commandes présentes dans la barre. Le menu est ancré à son bouton et se ferme sans déclencher les commandes sous-jacentes. Lorsque les commandes du film sont masquées, appuyez sur OK sur la télécommande ou sur Entrée pour mettre en pause ou reprendre la lecture. Le bouton Retour apparaît dans les commandes en pause. Ce bouton et la touche Retour de la télécommande ramènent à la liste.',
  'Sponsor skip':
    'Le lecteur lit les chapitres SponsorBlock du fichier, ou interroge l’API SponsorBlock par un hachage de l’ID vidéo. libVLC saute ensuite chaque segment.',
  'Phone speaker':
    'Une piste audio muette qui vise le haut-parleur intégré entraîne le son de libVLC. Un test chaque seconde renvoie un Bluetooth muet vers le haut-parleur.',
  Look: 'De simples Android Views écrites en code partagent un jeu de couleurs, de polices et la pastille de focus. Dans le logo Lumière, le symbole de lecture décompose la lumière blanche en reprenant les couleurs de l’icône.',
  'Music library':
    'Une tâche WorkManager parcourt chaque dossier et lit les tags avec libVLC. Les chansons vont dans SQLite sur l’appareil, hors de la sauvegarde Android.',
  'Music player':
    'Une session Media3 joue les chansons avec libVLC sans vidéo. Elle dessine la notification et l’écran de verrouillage, et la barre la suit sur chaque écran. Android combine le focus audio et les métadonnées de capture, sans audio ni identité des applications. La reconnaissance au format mono à 16 kHz du détecteur partagé de mots d’activation dépend du focus audio.',
  'MusicBrainz and YouTube':
    'MusicBrainz nomme les titres, les artistes et les albums. yt-dlp tourne en Python via Chaquopy et prend le son sur YouTube, dans l’APK de GitHub.',
  Audiobooks:
    'L’analyse regroupe les fichiers audio en livres à partir des métadonnées OPF, des tags et des noms de dossiers. BookScreen sur Android et le lecteur de livre partagé webOS/ordinateur affichent la couverture, la liste des chapitres et la progression totale. Les marqueurs intégrés sont utilisés si disponibles ; sinon chaque fichier audio constitue un chapitre. La barre du chapitre ne cherche que dans le chapitre courant ; la progression du livre entier est en lecture seule. Les changements de chapitre ou de livre précédent/suivant demandent confirmation ; les positions enregistrées sont reprises. Sur Android et Google TV, les marqueurs détectés tardivement mettent à jour la liste sans relancer la lecture. Sur Android, Google TV, webOS et ordinateur, sélectionner l’unique ligne du chapitre courant ne ramène pas le livre au début. Sur Android, Google TV, LG webOS et ordinateur, la rubrique Livres audio affiche la liste des auteurs. Tous les livres inclut les titres dont l’auteur est inconnu.',
  'Video library':
    'L’analyse garde seulement le chemin de chaque vidéo dans SQLite. Un analyseur lit la série, la saison et l’épisode dans les noms, et Wikidata ajoute leurs autres noms. Le téléphone lit et écrit les fiches de films du téléviseur LG dans un fichier à côté des films sur le NAS, en SMB avec smbj.',
  'Find tabs':
    'La barre du lecteur envoie un lien Android avec l’artiste et le titre à Guitar Upscale. Le bouton apparaît seulement quand Android trouve cette app.',
  'Google Play build':
    'Un second type de build retire la mise à jour intégrée, l’accès complet aux fichiers et le module en ligne. Google Play le met ensuite à jour.',
  'Voice commands':
    'sherpa-onnx entend Hey Lumi sur le téléphone, et la reconnaissance vocale d’Android prend la commande. Une recherche trouve la chanson, le livre ou la vidéo, et la synthèse vocale répond.',
  'Online music':
    'Le module en ligne lance yt-dlp en Python par Chaquopy. MusicBrainz nomme les chansons et YouTube donne le son, dans l’APK de GitHub sur un téléphone 64 bits.',
  'Lumiere Pro':
    'Google Play Billing vend un seul produit Pro, et l’app interroge Google Play à chaque lancement. Un seul test dans l’app ouvre les fonctions vocales et masque la bannière.',
  'LG Magic Remote voice controls':
    'Le lecteur lit le texte dicté dans le champ de recherche et annule les demandes en attente au changement de piste.',
  'Desktop voice controls':
    'Avec votre accord, le navigateur transcrit la parole. Seul le cadre principal peut accéder au micro.',
  'LG webOS app':
    'Une page web en TypeScript lit les vidéos avec le lecteur de la télé. Un service Node du même paquet webOS liste les clés USB et le NAS en WebDAV, et envoie les fichiers à la page.',
  'Optional library setup and NAS finder':
    'NasFind frappe au port 445 sur tout le réseau /24 du téléviseur et demande chaque nom par NetBIOS. Après la connexion, libVLC liste les partages, et les dossiers de la bibliothèque gardent le type de chaque dossier dans SharedPreferences.',
  'Windows and Mac app':
    'Electron exécute la page webOS et son service Node sans changement. La page se charge depuis sa propre origine lumiere://, et le service liste le dossier personnel et les disques à la place des clés USB.',
  'Windows notification area':
    'L’application de bureau Windows poursuit la lecture lorsque sa fenêtre est fermée. L’icône de la zone de notification bascule la lecture et son menu rouvre la fenêtre ou quitte l’application.',
  'iPhone app':
    'Le client iOS 17+ est natif, en SwiftUI et AVFoundation. Il utilise des signets sécurisés pour les dossiers, conserve les positions de lecture locales, prend en charge l’audio sur l’écran verrouillé et propose des commandes vocales localisées ainsi que Hey Lumi en option.',
  'Continue Watching':
    'L’historique est construit à partir des positions de lecture enregistrées. Android Views et l’interface commune à webOS et aux ordinateurs utilisent l’accordéon du système de design. Le groupe le plus récent s’ouvre en premier. Le filtre par type affiche une liste simple.',
  'Film look':
    'Une couche de grain dessinée au-dessus de la vidéo ne coûte rien au décodeur, donc le HDR et le décodage matériel restent. Sur Android 12 et plus, le lecteur passe la cadence du film à Surface.setFrameRate.',
  'Caught songs':
    'Un récepteur de l’APK GitHub vérifie que SongCatcher a envoyé la prise, puis l’enregistre dans liked-songs.db. Une chanson des dossiers pointe vers son fichier, une autre garde son adresse YouTube.',
  'Titles of films, series and books':
    'La recherche de films demande à Wikidata le titre russe et anglais et l’année. Une fonction par app construit la ligne : Titles.label sur Android, titleLine sur webOS.',
  'Library scan':
    'Chaque dossier de la bibliothèque est une tâche avec une phase. Une fonction calcule à partir des tâches la part terminée et le temps restant : ScanProgress.kt sur Android et scan-progress.ts sur webOS, avec les mêmes tests. Les dossiers sont groupés par appareil, et 3 groupes tournent en même temps. Lumiere lit le dossier choisi et ses sous-dossiers. Si une lecture échoue, les entrées précédentes sont conservées.',
  'Play all and Shuffle all on a folder':
    'FolderPlay.kt sur Android et folder-play.ts sur webOS parcourent le dossier et chaque sous-dossier en profondeur, dans l’ordre de l’arborescence. Les chansons vont dans la file musicale et les vidéos dans la file vidéo, l’aléatoire étant réglé avant.',
  'Breadcrumbs and one level up or down':
    'CrumbTrail.kt sur Android et crumbs.ts sur webOS choisissent les éléments du fil à montrer : chacun jusqu’à 4, sinon le premier, des points de suspension et les deux derniers. Chaque écran garde la ligne à mettre au focus quand il remonte d’un niveau.',
  'Lumiere as the default player':
    'Sur Android, OpenActivity reçoit chaque fichier vidéo ou audio et passe le droit de lecture au lecteur. Sur ordinateur, l’installateur enregistre les types, puis la page prend le fichier une fois via /luna/opened et le lit depuis son dossier. Sur Android, Lumiere fait défiler l’album ou la liste de l’artiste jusqu’au morceau. Si le morceau est absent de la bibliothèque, Lumiere affiche son dossier dans Appareils. Depuis l’Explorateur ou le Finder, Lumiere ouvre toujours le dossier dans Appareils.',
  'Four home destinations and a content filter':
    'La destination et le filtre de média sont des états indépendants. Le parcours des dossiers conserve les fichiers correspondants et leurs parents ; le filtre limite aussi Tout lire et la lecture aléatoire. Les sélecteurs de destination et de type de média sont des commandes distinctes, bordées et séparées de 8 unités ; le focus reste distinct de la sélection. Les films, séries, dessins animés, morceaux et livres audio sont d’abord triés par nom affiché dans l’ordre croissant. Chaque bibliothèque mémorise son sens de tri.',
  'Filter this list':
    'Android lit le libellé dans l’adaptateur de la liste, et la page commune à webOS et à l’ordinateur le lit dans la ligne. Les deux gardent les lignes dont le libellé contient chaque mot saisi, sans tenir compte de la casse. La vérification avance par petits lots, et une longue liste reste fluide. Choisir un résultat lance l’action de la ligne d’origine. La recherche dans toutes les bibliothèques est séparée et lit l’index local.',
  'Headset seeking':
    'Suivant et Précédent via Bluetooth ou le système changent de morceau une fois par appui en musique et déplacent la lecture dans les livres audio et les films. Avance et retour rapides déplacent toujours la lecture. La règle de déplacement transforme les commandes reçues en pas courts ou accélérés, arrête la répétition au relâchement et enregistre le pas fixe. Le mode Auto et les pas de 5, 10 ou 30 secondes se règlent directement dans « Autres actions ».',
};

export default features;
