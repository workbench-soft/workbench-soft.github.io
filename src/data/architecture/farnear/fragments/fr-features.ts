import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Install Farnear':
    'La page conserve l’événement d’installation avant le chargement de la langue. Un clic ouvre sa confirmation à usage unique ; le manifeste lance l’accueil avec les données du navigateur.',
  'Calls through a link':
    'La fin du lien porte la clé de la salle, donc le Worker ne voit que des messages scellés. WebRTC relie ensuite jusqu’à 4 appareils en maillage.',
  'Recover a dropped call':
    'Après une coupure un côté envoie une offre de redémarrage ICE, jusqu’à 3 fois. Une file par pair empêche une ancienne réponse de gagner.',
  'Return to a call':
    'Le navigateur retient l’appel ouvert pendant 30 minutes, donc le lien rejoint seul. Un Web Lock par salle laisse un onglet plus récent reprendre l’appel.',
  'Relay for blocked networks':
    'Le Worker donne à chaque navigateur des réglages TURN de courte durée par son socket. ICE essaie d’abord les chemins directs puis passe par un relais.',
  'Share the call link':
    'Le panneau d’invitation prépare un brouillon pour Gmail, WhatsApp ou Telegram dans la langue de l’app. Autres apps ouvre la feuille de partage du système.',
  'Join with a room code':
    'Le code est un hachage de la clé de la salle. Un appareil de la salle y répond par un échange CPace dans un salon Nostr, et un relais qui observe ne lit pas le lien.',
  'Saved rooms':
    'Un lien de salle reste dans le stockage du navigateur sous un nom, et aucun serveur ne garde la liste. La même clé ouvre la même salle à chaque fois.',
  Board:
    'Des modules purs gardent les traits et les traits effacés en 2 ensembles, envoyés par les canaux de données WebRTC. Un canvas les dessine hors de React.',
  'Share an image or video':
    'Le fichier part en morceaux par son propre canal de données vers chaque personne. Lecture, pause et saut de la personne qui partage passent par le canal de contrôle.',
  'Music on the board':
    'Chaque appareil lit le débit avec music-metadata et calcule une FFT par colonne du fichier décodé. Le fichier passe par le canal de fichiers du tableau comme une vidéo, et le lecteur partagé utilise la synchro vidéo.',
  Lessons:
    'L’appareil du propriétaire envoie le blocage, le temps restant et son zoom sur le canal de contrôle. Le tableau garde les traits de chaque page, et les diapos attendent dans IndexedDB.',
  'Lesson tasks':
    'La question et les réponses passent par le canal de contrôle. Le cahier de chaque élève est un tableau à part que seul l’enseignant reçoit, et un mot ou un tampon glissé part en copie plus récente.',
  'Contacts and ringing':
    'La sonnerie est un push web scellé pour l’autre appareil et envoyé via le Worker. L’app Android le reçoit par les services Google Play, sans Firebase.',
  'Ads and remove ads':
    'AdMob affiche la bannière Android et la pub après un appel. Play Billing vend leur suppression, et la page de salle ne charge pas de script de pub.',
  'Farnear Pro':
    'Play Billing vend Pro dans l’app Android, et les navigateurs ont les outils gratuitement. Un appareil avec Pro le dit dans son bonjour scellé, et la salle ouvre le tableau.',
  'Android app':
    'Une enveloppe WebView en Kotlin charge le site en ligne et lui passe la caméra et le micro. La CI signe chaque APK et le met dans une version GitHub publique.',
  'iPhone app':
    'Capacitor charge le site en ligne, et des jumeaux Swift des parties Kotlin ajoutent StoreKit, AdMob et la feuille de partage. Le code attend son premier build.',
  Languages:
    'i18next garde les 9 catalogues, et un choix change chaque écran tout de suite. Le choix reste sur l’appareil.',
  'App icon':
    'Un seul SVG sert de source au favicon, aux icônes web et aux tailles du lanceur Android. Android reçoit aussi une icône adaptative et une icône à thème.',
  'Call stage':
    'Un module de scène choisit la grande tuile et la bande selon l’épingle et l’écran partagé. Chaque appareil mesure lui-même les voix pour l’anneau de parole.',
  'Share a screen':
    'Chaque connexion garde dès le début une place vidéo libre, donc un écran partagé n’exige pas de nouvelle offre. Le tableau dessine par-dessus.',
  'Take a photo':
    'modern-screenshot saisit l’appel visible en PNG, avec la vidéo et le tableau. L’app Android l’enregistre dans Téléchargements, et l’image reste hors des serveurs.',
  'Your name':
    'Le nom reste dans le stockage du navigateur et part aux autres dans le bonjour scellé. Un changement se voit dès l’appel suivant.',
  'Video background':
    'MediaPipe trouve la personne sur l’appareil, et un canvas la dessine sur un flou ou une image. Cette piste canvas remplace la caméra avant l’envoi.',
  'Call transcript and summary':
    'Un appareil fait tourner Whisper dans le navigateur, sur WebGPU quand il peut. Les lignes partent aux autres par un canal de données et restent dans IndexedDB. Le résumeur intégré de Chrome écrit le résumé.',
  'Recover stalled media':
    'Un contrôle lit les octets et les images reçus de chaque piste toutes les 3 secondes. Un blocage de 15 secondes lance une réparation ICE, puis la reconstruction de cette paire.',
  'Shared call titles':
    'Le titre passe dans la signalisation scellée avec un compteur de révision. La révision la plus récente gagne sur chaque appareil, et le Worker ne peut pas le lire.',
  'Shared documents on the board':
    'PDF.js peint une page PDF et un moteur PowerPoint peint une diapo sur l’appareil. Pages tournées et retraits passent par le canal de contrôle.',
  'Board text':
    'Un texte est un trait du tableau avec des mots et un point, il se synchronise, s’efface et s’annule comme l’encre. Sa taille suit la hauteur du tableau, il garde sa place à tout zoom.',
  'Board stamps':
    'Un tampon est un trait du tableau avec un point et un type, il se synchronise, s’efface et s’annule comme l’encre. Sa taille est une part de la hauteur du tableau.',
  'Board pages':
    'Un tableau vide prend l’identifiant de page blank, et chaque message de page porte la page la plus haute, pour qu’un retardataire sache combien il y en a. Les traits gardent leur page comme sur les diapositives.',
  Colouring:
    'Les dessins sont des tracés SVG fermés, dessinés pour Farnear. Le dessin de chaque page et la couleur de chaque zone passent par le canal de contrôle, le dernier gagne.',
  'Noughts and crosses':
    'Chaque coup porte son numéro, si bien qu’un coup hors tour ou sur une case prise tombe sur chaque appareil. L’état du jeu part vers chaque pair qui ouvre un canal.',
  'YouTube together':
    'L’API YouTube IFrame Player ne se charge qu’une fois un lien partagé, depuis l’hôte sans cookies. Lecture, pause et saut partent en un seul état, le dernier gagne.',
  'Contacts and rooms':
    'Contacts et salles partagent une liste enregistrée dans le navigateur, chacun avec son type. Un nom de contact reste sur l’appareil, un titre de salle se synchronise.',
  'Search and share preview':
    'Un plugin Vite prérend la page d’accueil dans chacune des 9 langues au build. Un autre écrit le plan du site, et chaque page porte ses balises d’aperçu.',
  'Messages in a call':
    'Une ligne passe scellée par la signalisation de la salle, à part du chemin vidéo. Chaque appareil la garde dans IndexedDB et échange les lignes manquantes à l’appel suivant.',
  'Reactions and raised hands':
    'Chaque réaction part en message scellé par la signalisation du salon, 3 par seconde au plus. Une main levée voyage dans l’état du participant que la liste répète toutes les 5 secondes, donc les retardataires la voient. Des keyframes CSS dessinent la montée et les éclats.',
  'Button hints':
    'Un module partagé affiche la bulle après un survol ou un appui long. Un appui long montre le nom et retient le tap.',
  'Close Farnear and take back its permissions':
    'La page termine l’appel et la sonnerie, puis demande à l’enveloppe Android de rendre ses autorisations et de se fermer. Un navigateur reçoit les étapes pour les réinitialiser à la main.',
  'Recovering an invitation':
    'La recherche du code de salle conserve l’état d’annulation et ignore les réponses tardives. Après un échec de copie ou de partage, le texte complet de l’invitation reste sélectionnable.',
};

export default features;
