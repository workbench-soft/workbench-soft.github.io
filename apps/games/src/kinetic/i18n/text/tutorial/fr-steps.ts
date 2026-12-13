import type { TutorialCopy } from '../../../tutorial-copy.ts';

const steps: TutorialCopy['steps'] = {
  inventory: {
    title: 'Trouve ta première pièce',
    body: 'Dans Parts, choisis « Plateforme ». Sa carte indique la taille, l’usage et le stock.',
    tip: 'Clavier : va sur « Plateforme » avec Tab et appuie sur Entrée. Le stock du bac à sable n’est pas une limite de mission.',
  },
  platform: {
    title: 'Place une plateforme',
    body: 'Clique ou touche l’atelier pour placer ta « Plateforme ».',
    tip: 'Clavier : place le focus sur « Placer le type choisi au centre » et appuie sur Entrée.',
  },
  ball: {
    title: 'Ajoute une bille',
    body: 'Choisis « Bille en laiton » et place-la au-dessus de la plateforme.',
    tip: 'Clavier : place-la au centre. À la tâche suivante, tu glisseras la plateforme dessous.',
  },
  move: {
    title: 'Déplace la plateforme',
    body: 'Choisis « Plateforme » dans « Choisir une pièce placée ». Place-la sous la bille.',
    tip: 'Clavier : appuie huit fois sur « Descendre », ou ajoute 80 à « Y (px) » et choisis « Appliquer la position ».',
  },
  rotate: {
    title: 'Donne-lui une pente',
    body: 'Garde la « Plateforme » sélectionnée et choisis « Pivoter à droite » pour une pente de 15°.',
    tip: '« Pivoter à gauche » marche aussi. Le champ « Rotation (degrés) » accepte un angle exact.',
  },
  run: {
    title: 'Lance ta machine',
    body: 'Choisis « Lancer la machine » et regarde la bille bouger.',
    tip: 'La simulation utilise ton plan enregistré. Les positions en mouvement ne le remplacent pas.',
  },
  pause: {
    title: 'Mets en pause et observe',
    body: 'Choisis « Mettre en pause » pour figer la simulation.',
    tip: 'Si la pause n’est pas disponible, choisis d’abord « Lancer la machine ». « Reprendre » continue la même simulation.',
  },
  reset: {
    title: 'Reviens à ton plan',
    body: 'Choisis « Réinitialiser la simulation » pour revenir à l’édition.',
    tip: 'Si tu n’as pas lancé la machine, choisis « Lancer la machine », puis « Réinitialiser la simulation ». Ton plan reste intact.',
  },
  connect: {
    title: 'Branche le moteur de départ',
    body: 'Après « Réinitialiser la simulation », choisis « Interrupteur manuel » dans « Choisir une pièce placée », puis « Relier la pièce choisie ».',
    tip: 'Choisis ensuite « Roue motorisée commutée », puis « Relier à la première pièce ». Le fil transmet le signal de l’interrupteur.',
  },
  debug: {
    title: 'Trouve le signal manquant',
    body: 'Choisis « Interrupteur manuel ». Mets « État initial de l’interrupteur » sur MARCHE, choisis « Appliquer le réglage », puis « Lancer la machine ».',
    tip: 'Le moteur a besoin d’un fil et d’un signal MARCHE. La tâche est validée quand ce signal l’atteint.',
  },
  invite: {
    title: 'Prépare une invitation',
    body: 'Ouvre « Gérer les invitations », puis choisis « Créer une invitation » dans « Invitations et accès ».',
    tip: 'Créer le lien ne l’envoie pas. Choisis « Éditeur » ou « Lecteur » ; copier et partager restent à ton choix.',
  },
};
export default steps;
