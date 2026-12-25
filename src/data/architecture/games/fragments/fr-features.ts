import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Rooms by link':
    'Le Worker relie chaque code de salle à son propre Durable Object. Un jeton aléatoire dans le navigateur représente le joueur, et la salle n’en garde que l’empreinte.',
  'Kids mode':
    'La synthèse vocale du navigateur lit chaque mot à voix haute. La liste pour enfants associe 80 mots à une image dans chacune des 9 langues.',
  'Guess the drawing':
    'L’objet de la salle choisit le mot et vérifie chaque proposition sur le serveur. Des alarmes finissent chaque tour, et les points suivent la vitesse de la réponse.',
  'Drawing telephone':
    'La salle passe chaque phrase et chaque dessin au joueur suivant selon un minuteur. Chaque histoire va dans le stockage de la salle pour l’album.',
  'Clue duel':
    'La salle distribue un plateau commun de 12 mots et 2 mots secrets par équipe. Le serveur compte à part les mots de l’équipe et les mots volés.',
  'Drawing tools':
    'Le peintre du canevas change chaque trait en actions sur une grille fixe. La salle les envoie aux autres joueurs à intervalles de 80 ms, et l’annulation retire la dernière action.',
  Languages:
    'L’app de la salle garde ses textes dans 9 fichiers, et les listes de mots existent en 9 langues. Astro construit les pages en anglais et en russe.',
  Ads: 'AdSense place la bannière sur les pages du site. Dans les apps le plugin AdMob pour Capacitor l’affiche après le formulaire de consentement là où la loi le demande.',
  'Android and iOS apps':
    'Capacitor emballe les pages construites dans des apps natives qui les chargent depuis des fichiers locaux. Les apps ouvrent leurs sockets sur le Worker des jeux.',
  'Party look':
    'Un CSS commun pose la lueur de nuit, les pastels clairs et une couleur par jeu. Le mouvement s’arrête avec le réglage de réduction des animations.',
  'Kinetic first-run choices':
    'Le démarrage ouvre un exercice, la campagne ou un atelier privé modifiable. Les liens explicites ignorent ce choix ; un échec de création préserve le projet précédent. Le menu s’affiche après le chargement de la langue de l’interface. Les campagnes et les défis chargent les données de mission à l’ouverture.',
  'Kinetic sound mixer':
    'Chacune des cinq campagnes a sa propre liste de lecture parmi 48 enregistrements. Le menu et l’atelier libre conservent leurs listes. La note et le curseur permettent de couper la musique ou de régler son volume.',
  'Kinetic friction clutches':
    'Le moteur physique limite le couple transmis par chaque courroie à l’arbre d’embrayage. La surcharge permet le glissement ; le désengagement retire le couplage.',
  'Kinetic mechanical parts':
    'Les formes de collision de Planck délimitent les passages. Les articulations limitent la course des butoirs.',
  'Kinetic saved part groups':
    'Le plan stocke les groupes avec les pièces et les connexions. Les changements de groupes figurent dans l’historique de la salle partagée.',
  'Kinetic 2D and 3D worlds':
    'Le menu crée un plan dans l’espace choisi. Les badges lisent les données de mission ou le plan actif ; l’API de copie utilise la version de schéma correspondante. Les poignées projettent le rayon du pointeur sur un axe du monde et réutilisent le déplacement validé et son annulation. Un compte à rebours à pas fixes pilote les relais spatiaux ; le format d’instantané v3 restaure les pas restants. La bascule SET/RESET réutilise le drapeau actif enregistré et la provenance SET. Le bouton à impulsion stocke les pas restants dans l’octet de commutation de la pièce. La charge de contact calculée par Rapier détermine le frottement à la surface du convoyeur orienté. L’instantané du registre conserve le prochain échantillon et la sortie courante. L’instantané v4 restaure la phase de l’horloge et la mémoire des circuits. Les signaux commandent la vitesse angulaire des moteurs compatibles autour de leur axe local. Le filtre de contacts de Rapier suit la face marquée de la plateforme. Les rayons Rapier mettent à jour les récepteurs optiques pour le pas de circuit suivant. Les rotors commandés appliquent leur limite de couple par leur articulation rotative. Les transmissions spatiales vérifient le parallélisme et la coplanarité des axes, puis transfèrent le couple selon le rapport des rayons.',
  'Kinetic on a phone':
    'L’éditeur calcule ses panneaux selon la place autour du plateau : la bande, les objectifs et les commandes ne se recouvrent jamais. Un second doigt ou la rotation du téléphone annule un déplacement inachevé sans l’ajouter à l’historique.',
};

export default features;
