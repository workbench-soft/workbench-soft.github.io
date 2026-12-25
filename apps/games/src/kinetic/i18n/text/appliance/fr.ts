import type en from './en.ts';

export default {
  wallSocket: 'Prise murale',
  powerStrip: 'Multiprise',
  deskLamp: 'Lampe de bureau',
  toaster: 'Grille-pain',
  toastSlice: 'Tranche de pain grillé',
  vacuumCleaner: 'Aspirateur',
  kitchenMixer: 'Batteur de cuisine',
  electricMotor: 'Moteur électrique',
  detail: {
    wallSocket:
      'Donne du courant tant que son interrupteur est allumé. Un objet en mouvement qui la frappe bascule l’interrupteur.',
    powerStrip: 'Transmet le courant de n’importe quel fil d’entrée à tous les appareils branchés.',
    deskLamp:
      'Éclaire depuis son abat-jour tant qu’elle a du courant et que son interrupteur est allumé. Une corde tirée d’un coup sec sur le cordon bascule l’interrupteur. Les capteurs de lumière voient le faisceau.',
    toaster:
      'Après 1 seconde de courant, projette vers le haut ce qui est posé dessus. Sans rien dessus, il éjecte une fois sa propre tranche.',
    toastSlice: 'Une tranche légère. Le grille-pain en éjecte aussi une à lui.',
    vacuumCleaner: 'Avec du courant, attire les objets légers et libres vers sa buse.',
    kitchenMixer:
      'Avec du courant, fait tourner son axe vite mais sans force. Reliez-le à une poulie par une courroie.',
    electricMotor: 'Avec du courant, tourne sa courroie lentement et avec beaucoup de force.',
  },
  toast: {
    title: 'Toast éjecté',
    description: 'Amenez la brique sur l’étagère haute. La bille d’acier frappera la prise en tombant.',
    hint: 'Placez le grille-pain sous la brique et reliez-y la prise.',
  },
  slices: {
    title: 'Toasts pour deux',
    description: 'Envoyez les deux tranches dans le panier.',
    hint: 'Un grille-pain vide éjecte sa propre tranche. Inclinez-le vers le panier et reliez la prise aux deux grille-pain.',
  },
  sweep: {
    title: 'Grand ménage',
    description:
      'Une seule prise doit alimenter l’aspirateur et le ventilateur du batteur. Amenez la boule de liège à l’aspirateur.',
    hint: 'Placez la multiprise, reliez-y la prise, puis reliez-la à l’aspirateur et au batteur.',
  },
  plant: {
    title: 'Centrale de l’écureuil',
    description:
      'Tina fait tourner le générateur. Avec son courant, soufflez la boule de liège de l’étagère dans le coin.',
    hint: 'Placez le moteur électrique, reliez-le au ventilateur par une courroie et à la multiprise par un fil.',
  },
  cord: {
    title: 'Tirez le cordon',
    description: 'La lampe de bureau est éteinte. Allumez-la pour que sa lumière atteigne le capteur de lumière.',
    hint: 'Reliez la prise à la lampe, puis suspendez la bille d’acier à la lampe par une corde. Sa chute tire le cordon.',
  },
} satisfies typeof en;
