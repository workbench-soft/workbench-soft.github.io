import type en from './en.ts';

export default {
  nail: 'Clou',
  plank: 'Planche',
  looseWheel: 'Roue libre',
  detail: {
    nail: 'Posez-le sur une pièce libre. La pièce tourne librement autour du clou. Un clou tient une pièce.',
    plank:
      'Une planche libre. Tirez la poignée d’un bout pour changer sa longueur. Une corde s’attache au bout le plus proche.',
    looseWheel: 'Une roue sans moteur. Sur un clou, elle tourne autour de son centre.',
  },
  plankLesson: {
    title: 'Accrochez-la au clou',
    description: 'Faites tomber la balle de la planche dans le panier.',
    hint: 'Placez le clou près du bout gauche de la planche. Le long côté descend sur la cheville et la balle roule.',
  },
  wheelLesson: {
    title: 'Roue libre',
    description: 'Clouez la roue pour que la balle qui tombe rebondisse dans la caisse.',
    hint: 'Placez le clou au centre de la roue libre. Elle tourne au lieu de tomber.',
  },
  combined: {
    title: 'Pont suspendu',
    description: 'Tenez la planche pour que la balle roule dans le panier.',
    hint: 'Clouez le bout gauche de la planche, puis attachez l’ancre de corde au bout droit.',
  },
} satisfies typeof en;
