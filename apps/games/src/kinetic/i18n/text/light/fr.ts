import type en from './en.ts';

export default {
  laser: 'Laser',
  flashlight: 'Lampe torche',
  sunWindow: 'Fenêtre au soleil',
  mirror: 'Miroir',
  prism: 'Prisme',
  lightSensor: 'Capteur de lumière',
  solarPanel: 'Panneau solaire',
  magnifier: 'Loupe',
  detail: {
    laser: 'Émet un rayon droit tant qu’il est alimenté.',
    flashlight: 'Éclaire en cône de trois rayons. Un objet en mouvement qui frappe son bouton l’allume pour de bon.',
    sunWindow: 'La lumière du soleil tombe de la fenêtre en trois rayons parallèles.',
    mirror: 'Renvoie un rayon par ses deux faces.',
    prism: 'Partage chaque rayon en deux, écartés de {split} rad de leur trajet.',
    lightSensor: 'Envoie un signal tant qu’un rayon le touche.',
    solarPanel: 'Alimente les appareils reliés tant qu’un rayon le touche.',
    magnifier: 'Concentre les rayons à {focal} px. Une pièce inflammable au foyer s’allume après {seconds} s.',
  },
  mirrorTrick: {
    title: 'Tour de miroir',
    description: 'Allumez le capteur derrière le mur. La prise est déjà allumée.',
    hint: 'Placez le laser, reliez-le à la prise, puis tournez le miroir vers le capteur.',
  },
  burningGlass: {
    title: 'Verre ardent',
    description: 'Allumez la mèche avec la lumière du soleil.',
    hint: 'Tenez la loupe au-dessus de la mèche pour que son foyer tombe sur le cordon.',
  },
  torchButton: {
    title: 'Bouton de lampe',
    description: 'La bille va allumer la lampe torche. Faites servir sa lumière.',
    hint: 'Placez le capteur de lumière là où tombent les rayons de la lampe.',
  },
  solarRelay: {
    title: 'Relais solaire',
    description: 'Soufflez la bille de liège hors de l’étagère. La bille qui tombe allume la prise du laser.',
    hint: 'Placez le panneau solaire dans un rayon du prisme et reliez-le au moteur.',
  },
} satisfies typeof en;
