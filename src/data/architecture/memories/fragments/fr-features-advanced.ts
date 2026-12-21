import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap vend le produit via Google Play et l’App Store. Un seul module vérifie l’achat avant l’ouverture de chaque fonction verrouillée. Un compteur sur le téléphone garde les 5 recherches gratuites du mois civil, et la liste des personnes marque comme gratuites les 3 personnes qui ont le plus de photos.',
  'Desktop sorter':
    'Une app Tauri avec un backend Rust trie un dossier sur l’ordinateur. Elle relie la même crate de règles de dossiers que le téléphone.',
  Archive:
    'La liste des mois lit les comptes de photos par jour, tenus par des déclencheurs. Un appui demande les fichiers du mois par heure de prise.',
  'Trip list and places map':
    'La liste des voyages réunit les voyages à l’étranger et les virées dans le pays, tirés des comptes par jour. Leaflet dans une WebView dessine la carte à partir des comptes par petite case. Les voyages à l’étranger s’affichent sur des cartes distinctes par pays, même lorsque les dates se chevauchent.',
  People:
    'Un moteur Rust sur le NAS groupe les visages avec YuNet et SFace. Le téléphone télécharge le résultat et renvoie noms et fusions au NAS. Le NAS analyse des images extraites des vidéos et publie un score de similarité avec le groupe. L’appli enregistre plusieurs corrections en une seule écriture WebDAV. Ajustez le seuil de confiance, appuyez longuement pour sélectionner une plage et utilisez la barre de défilement pour parcourir les longues listes. Les cadres laissent un peu d’espace autour des visages. Les vignettes affichent les noms enregistrés en petits caractères. Le même réglage les affiche ou les masque dans ces vues. Touchez un cadre et confirmez pour retirer une association erronée.',
  'Journal about a person':
    'Chaque personne a un fichier JSON sur le NAS, écrit avec If-Match pour que deux applis puissent ajouter des notes. Les médias choisis sont envoyés à côté, les photos du jour viennent des groupes de visages, et un Cloudflare Worker reformule les notes du Google Doc et y renvoie les modifications de l’appli.',
  'Search by what a photo shows':
    'Le moteur des visages sur le NAS passe chaque photo dans CLIP et garde ses meilleures étiquettes parmi 362. Le téléphone les télécharge et les croise avec les visages et les lieux.',
  'Event folders in any file browser':
    'Un conteneur Node sur le NAS lit chaque nuit les tags des noms de dossiers et crée des liens symboliques vers eux. Samba suit les liens, et un client SMB voit des dossiers ordinaires.',
  'Indexing progress page':
    'Le moteur de visages et l’indexeur écrivent des fichiers d’état sur le NAS. Un serveur Node en fait une page en direct avec des événements serveur.',
  'Albums about a person':
    'Le fichier d’album garde la personne, sa date de naissance et les notes. Le serveur d’albums du NAS range les photos par année d’âge.',
  'Turn a photo':
    'Le moteur de visages essaie chaque photo tournée de 90, 180 et 270 degrés. Le téléphone règle l’orientation EXIF et remplace le fichier sur le NAS après un contrôle.',
  'Edit a photo':
    'Konva fait tourner l’éditeur dans un composant Expo DOM. Enregistrer une copie écrit un JPEG sur le téléphone et le NAS, et Enregistrer remplace le fichier après une comparaison des octets.',
  'Draw a new picture':
    'Le même éditeur Konva s’ouvre sur une feuille vierge. L’enregistrement place le dessin sur le téléphone et sur le NAS selon les règles d’envoi.',
  'Photos on the phone':
    'Un module Expo local en Kotlin lit le dossier de l’appareil photo grâce à une autorisation unique. Ses fichiers rejoignent le même index que ceux du NAS.',
  Settings:
    'Les petites valeurs restent dans le stockage clé valeur d’expo-sqlite et se chargent au démarrage. Le mot de passe du NAS reste dans le stockage sécurisé.',
  'Duplicates on the NAS':
    'L’index regroupe les fichiers du NAS par heure de prise de vue et par taille. L’indexeur NAS facultatif vérifie le contenu avec SHA-256. En son absence, l’application compare les octets via WebDAV.',
  Updates:
    'Un paquet de mise à jour partagé lit la dernière release GitHub et ouvre l’installeur Android. La version Google Play le remplace par des modules vides.',
  'Light, blur and fonts':
    'Les filtres Konva appliquent les curseurs de couleur, puis un flou autour d’une ellipse ou d’une bande. Chaque légende garde sa famille de police.',
  'On the iPhone':
    'Des fichiers iOS remplacent les modules Android par des versions pour la photothèque, URLSession et l’App Store. Les règles de dossiers tournent en XCFramework Rust via Swift.',
  'Keep selected phone copies during cleanup':
    'La sélection des chemins vérifiés reste distincte de l’aperçu NAS. La confirmation transmet uniquement ces chemins au contrôle final et aux protections de suppression existantes.',
  'Recover public album media':
    'Le navigateur suit la requête média active et restaure le focus à la fermeture. Les réponses obsolètes sont ignorées ; réessayer et télécharger restent des actions explicites.',
};

export default advanced;
