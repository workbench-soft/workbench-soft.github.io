import type en from './en.ts';

export default {
  mouse: 'Souris',
  cat: 'Chat',
  pedestrian: 'Piéton',
  foodCan: 'Boîte de pâtée',
  canOpener: 'Ouvre-boîte',
  detail: {
    mouse:
      'Court vers le fromage le plus proche qu’elle voit et fuit tout chat qu’elle voit. Elle passe par des trous trop petits pour un chat.',
    cat: 'Poursuit une souris qu’il voit et lui saute dessus. Un objet rapide ou une explosion à côté l’effraie un moment. Sans souris, il va vers la nourriture ouverte.',
    pedestrian:
      'Marche tout droit et fait demi-tour contre un mur. Après une chute brutale, il reste assis un moment, sonné.',
    foodCan: 'Pâtée pour chat fermée. Une fois ouverte par un ouvre-boîte, un chat vient manger.',
    canOpener: 'Tant qu’il est alimenté, il ouvre les boîtes de pâtée à côté de lui.',
  },
  cheeseRun: {
    title: 'Course au fromage',
    description: 'Amène la souris au bout du sol.',
    hint: 'Une souris court vers le fromage qu’elle voit.',
  },
  dinnerTime: {
    title: 'L’heure du dîner',
    description: 'Amène le chat jusqu’à la boîte de pâtée.',
    hint: 'Place l’ouvre-boîte à côté de la boîte et relie-le à la prise.',
  },
  wayHome: {
    title: 'Retour à la maison',
    description: 'Ramène le piéton sur la partie gauche du sol.',
    hint: 'Un piéton fait demi-tour contre un mur.',
  },
  mouseHole: {
    title: 'Trou de souris',
    description: 'Garde la souris devant le chat jusqu’au bout.',
    hint: 'Une poutre basse laisse un passage : la souris passe, pas le chat.',
  },
} satisfies typeof en;
