import type en from './en.ts';

export default {
  scissors: 'Ciseaux',
  needle: 'Aiguille',
  jackBox: 'Diable en boîte',
  delayBox: 'Boîte à retardement',
  windupToy: 'Jouet mécanique',
  kettle: 'Bouilloire',
  detail: {
    scissors:
      'Coupent une fois : sur HIGH ou quand une pièce en mouvement appuie sur la poignée. Tranchent une corde aux lames et crèvent un ballon. Une courroie est trop solide.',
    needle: 'Une pointe fixe. Un ballon qui la touche éclate.',
    jackBox:
      'Tournez-le avec une courroie. Après un demi-tour, le ressort jaillit et projette ce qui est devant. Le fragile se brise. Retournez-le pour viser à gauche.',
    delayBox:
      'Tournez-la avec une courroie. Après 3 tours, le couvercle s’ouvre et lance vers le haut ce qui est posé dessus.',
    windupToy: 'Roule 5 secondes puis s’arrête. Retournez-le pour rouler à gauche.',
    kettle: 'Placez-la au-dessus d’une flamme. Après 2 secondes, elle siffle de vapeur et envoie HIGH.',
  },
  scissorsLesson: {
    title: 'Clac',
    description: 'Balancez la bille au bout de la corde et lâchez-la dans le panier.',
    hint: 'Attachez la bille à l’ancrage. Posez les ciseaux sur la corde et reliez-leur le capteur.',
  },
  needleLesson: {
    title: 'Le ballon éclate',
    description: 'Crevez le ballon avant qu’il ne s’envole.',
    hint: 'Posez l’aiguille au-dessus du ballon.',
  },
  jackLesson: {
    title: 'Surprise !',
    description: 'Cassez le vase.',
    hint: 'Posez le diable en boîte à gauche du vase et reliez-le par courroie à la poulie du moteur.',
  },
  delayLesson: {
    title: 'Trois tours',
    description: 'Lancez la bille par-dessus le mur dans le panier.',
    hint: 'Posez la boîte à retardement sous la bille et reliez-la par courroie à la poulie du moteur.',
  },
  windupLesson: {
    title: 'Remontez-le',
    description: 'Poussez la bille de l’étagère dans le panier.',
    hint: 'Posez le jouet mécanique sur l’étagère, à gauche de la bille.',
  },
  combined: {
    title: 'L’heure du thé',
    description: 'Cassez le vase. La bougie chauffe la bouilloire.',
    hint: 'Reliez la bouilloire à la poulie commandée, puis la poulie par courroie à un diable en boîte à gauche du vase.',
  },
} satisfies typeof en;
