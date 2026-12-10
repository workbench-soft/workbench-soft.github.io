import type en from './en.ts';

export default {
  runnerWheel: 'Roue à écureuil',
  bumpRunner: 'Moteur-souris à poussée',
  drumTreadmill: 'Tambour de course',
  windmill: 'Éolienne',
  handCrank: 'Manivelle',
  beltGenerator: 'Générateur à courroie',
  beltFan: 'Ventilateur à courroie',
  detail: {
    runnerWheel: 'Tina l’écureuil court sans arrêt et fait tourner la courroie. Elle patine au-delà de 12 N m.',
    bumpRunner: 'Une poussée réveille la souris. Elle tourne la courroie 4 secondes, puis attend la poussée suivante.',
    drumTreadmill:
      'Un jouet ou un animal qui court dessus fait tourner le tambour par frottement. Sa courroie entraîne la poulie suivante.',
    windmill:
      'L’air d’un ventilateur en marche ou d’un soufflet fait tourner les pales. La courroie transmet la rotation.',
    handCrank: 'Basculez le levier pour tourner la courroie. Rebasculez-le pour arrêter. Le levier envoie aussi HIGH.',
    beltGenerator:
      'Envoie HIGH tant que la courroie le fait tourner à plus de 1,2 rad/s. La bobine freine un peu l’arbre.',
    beltFan:
      'Souffle dans le sens de la flèche. Plus la courroie le fait tourner vite, plus l’air est fort, jusqu’à 3 rad/s.',
  },
  wheel: {
    title: 'La force de l’écureuil',
    description: 'Soufflez la balle de liège de son étagère jusque dans le coin. Tina court déjà dans sa roue.',
    hint: 'Placez le ventilateur à courroie entre la roue et la balle, flèche vers la droite, et reliez-le à la roue par courroie.',
  },
  wind: {
    title: 'Relais du vent',
    description: 'La soufflerie est trop loin de la balle de liège. Transmettez son vent par une courroie.',
    hint: 'Placez l’éolienne dans le flux de la soufflerie et reliez-la par courroie au ventilateur près de la balle.',
  },
  bump: {
    title: 'Alerte souris',
    description: 'La balle qui tombe doit lancer le tapis qui porte la balle de liège jusqu’au coin.',
    hint: 'Mettez le moteur-souris sous la balle qui tombe, reliez-le au générateur par courroie et le générateur au tapis par un fil.',
  },
  drum: {
    title: 'Jouet sur le tambour',
    description: 'La petite voiture court sur place. Transformez sa course en vent pour la balle de liège.',
    hint: 'Placez le tambour sous la voiture et reliez-le par courroie au ventilateur près de la balle.',
  },
  crank: {
    title: 'À la manivelle',
    description: 'Soufflez la balle de liège dans le coin à la main.',
    hint: 'Placez la manivelle, reliez-la au ventilateur par courroie et basculez son levier.',
  },
} satisfies typeof en;
