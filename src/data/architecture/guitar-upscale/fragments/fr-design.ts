import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    "Un joueur par appareil, et le son, l'horloge et les enregistreurs tournent tous sur l'appareil.",
    "Environ 100 morceaux intégrés arrivent en fichiers Guitar Pro, et les morceaux de l'utilisateur restent dans le navigateur.",
    "Le travail lourd a des limites dures. Une reconnaissance d'accords peut faire grimper la mémoire wasm à environ 600 Mo, et un envoi de Worker reste sous 3 Mio.",
  ],
  data: [
    "Les tranches Redux des réglages, de l'écran et du piano roll sont enregistrées dans localStorage, une clé par tranche.",
    "Morceaux, enregistrements, boucles et retouches du piano roll partagent une TickTimeline de notes et d'accords classés par temps d'horloge.",
    "Les morceaux intégrés sont dans Cloudflare KV par nom de fichier, avec un song-settings.json pour le choix d'accords de chaque morceau.",
  ],
  interfaces: [
    'Les sites de morceaux passent par des routes du Worker : recherche et métadonnées Songsterr, recherche et téléchargement de fichiers, paroles.',
    "Notes et accords circulent sur deux sujets RxJS, si bien que l'émetteur ignore qui les joue, les enregistre ou les anime.",
    "Les morceaux se chargent en .gp ou MIDI et s'exportent de même. La liste intégrée est songs/index.json, et chaque morceau est songs-json/<name>.json avec un hachage du contenu dans l'URL.",
  ],
  reliability: [
    "Chaque proxy de site a un délai maximal. Une recherche de paroles qui échoue car un site est en panne n'entre pas dans le cache.",
    "Une nouvelle version de redux-persist efface une tranche enregistrée sous l'ancienne, et le looper sauvegarde ses boucles avant qu'un changement de gamme, d'accordage ou de capodastre ne les efface.",
    "Une mélodie saute un tic qui a attendu plus de 10 ms, jusqu'à 8 de suite, si bien qu'un rendu lent après Play ne retarde pas la première note.",
  ],
  security: [
    "La route du propriétaire vérifie le SHA-256 de la clé du développeur et répond 404 en cas d'échec. Le jeton GitHub du déploiement est dans un secret du Worker.",
    "CORS ne laisse lire les proxys qu'aux origines Capacitor et au site, et le build serveur envoie HSTS, nosniff et frame-ancestors none.",
    "Les accords d'un fichier audio sont reconnus sur l'appareil avec ONNX. Seul l'APK de GitHub envoie un court extrait à Shazam pour nommer un morceau.",
  ],
  performance: [
    "L'horloge du rythme tourne dans un Web Worker avec des délais visés sur l'heure exacte depuis le départ, donc un fil principal occupé ne ralentit pas le rythme.",
    "Un pool d'au plus 4 workers cherche les positions d'accords un type à la fois, et chaque fonction de l'app se charge en composant paresseux.",
    "Les modèles d'accords se chargent à la première utilisation et restent dans Cache Storage. Le contexte audio du téléphone demande un tampon de 12 ms, car la réverbération crépitait à 4 ou 8 ms.",
  ],
  operations: [
    "Chaque push sur main lance les contrôles et le build Android côte à côte, et un contrôle en échec annule l'exécution. La version sort quand les deux passent.",
    "Une tâche de nuit à 19 h, heure de Sydney, construit le bundle Google Play seulement si l'app a changé. Un bundle prenait 40 à 46 minutes sur le runner lourd.",
    "OpenNext construit le serveur pour Cloudflare Workers, observabilité activée. Les versions reçoivent une étiquette date et compteur, et le build GitHub s'y met à jour.",
  ],
  tradeoffs: [
    'Un build statique pour le site, Android et iPhone plutôt que des apps natives, pour écrire chaque fonction une fois, au prix de plugins Capacitor pour le son et les achats.',
    "Le moteur tourne hors de React avec une copie simple des réglages plutôt que lire le store partout, pour que le code audio n'ait pas besoin de hooks, au prix d'un miroir à tenir à jour.",
    "Les modèles d'accords tournent sur l'appareil plutôt que via une API serveur, pour qu'un fichier ne quitte pas le téléphone, au prix de 14 Mo de modèles au premier lancement.",
    "Des instruments General MIDI échantillonnés plutôt qu'un synthétiseur, pour un vrai son de guitare et de piano, au prix du chargement des échantillons au premier toucher.",
  ],
};

export default design;
