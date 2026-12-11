import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: 'La position ou la rotation est hors de la plage prise en charge.',
  poseLimit: 'La pièce ne peut pas aller plus loin dans cette direction.',
  newMissionLocal:
    'Lancer une nouvelle mission dans ce projet local ? Elle remplace la conception actuelle. Les versions précédentes restent récupérables.',
  newMissionShared: 'Lancer une nouvelle mission ? Elle remplace le plan partagé pour tout le monde.',
  pressChanged: 'L’état de l’exécution ou des commandes a changé. Vérifie l’état actuel.',
  pressSent: 'Appui envoyé au serveur.',
  pressNotSent: 'Appui non envoyé.',
  builder: 'Constructeur {id}',
  emptyFavorites: 'Aucun favori pour l’instant. Choisis « Toutes les pièces » et utilise l’étoile des favoris.',
  emptyRecent: 'Aucune pièce récente pour l’instant. Choisis « Toutes les pièces » puis une pièce.',
  emptyMatch: 'Aucune pièce ne correspond. Modifie les filtres.',
  pasteTooLarge: 'Le texte de sélection est trop long. Reste sous 128 Kio de texte UTF-8.',
  pasteUnreadable: 'Le texte collé n’est pas une sélection Kinetic prise en charge.',
  pasteChanged: 'Le texte de sélection a changé. Vérifie-le avant de coller.',
  pasteReading: 'Lecture de la sélection dans le presse-papiers…',
  pasteCancelled: 'Collage annulé : la sélection, l’atelier ou la vue a changé. Réessaie.',
  pasteUnavailable:
    'Presse-papiers inaccessible. Colle le texte de sélection ci-dessous, puis choisis « Coller le texte ».',
} satisfies WorkshopActionsText;
