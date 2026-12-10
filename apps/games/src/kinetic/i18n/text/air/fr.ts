import type en from './en.ts';

export default {
  bellows: 'Soufflet',
  hotAirBalloon: 'Montgolfière',
  kettle: 'Bouilloire',
  detail: {
    bellows: 'Un objet en mouvement qui tombe dessus fait sortir un souffle d’air du bec pendant {seconds} s.',
    hotAirBalloon:
      'Une flamme dessous chauffe l’air du ballon. Chaud après {seconds} s, il monte, puis refroidit lentement.',
    kettle:
      'Une flamme dessous fait bouillir l’eau en {seconds} s. Ensuite la vapeur jaillit du bec tant que la flamme brûle.',
  },
  bellowsPuff: {
    title: 'Coup de soufflet',
    description: 'Éteins la bougie. La bille tombe toute seule.',
    hint: 'Place le soufflet sous la bille et tourne le bec vers la bougie.',
  },
  warmLift: {
    title: 'Montée tiède',
    description: 'Fais monter la montgolfière dans la zone marquée.',
    hint: 'Place la bougie juste sous le ballon et laisse-le chauffer.',
  },
  steamRelay: {
    title: 'Relais de vapeur',
    description: 'Éteins la bougie lointaine. La bougie proche brûle déjà.',
    hint: 'La vapeur de la bouilloire pousse la bille hors de l’étagère. Rattrape-la avec le soufflet.',
  },
} satisfies typeof en;
