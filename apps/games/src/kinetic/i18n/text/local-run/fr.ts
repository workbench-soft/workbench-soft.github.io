import type en from './en.ts';

export default {
  slowRun: 'Simulation en pause, car cet appareil a pris du retard. Reprends pour continuer depuis le pas enregistré.',
  otherMission:
    'Ce projet utilise une autre mission ou version de physique. Son plan peut être exporté ou modifié sans risque ; choisis une mission actuelle avant de lancer.',
  fixedParts:
    'Ce plan ne respecte pas les pièces fixes, l’inventaire ou les règles de connexion de la mission. Exporte-le ou choisis une nouvelle mission avant de lancer.',
  incompatible: 'Le lancement enregistré est incompatible. Ton plan est intact. Démarre un nouveau lancement.',
  restoredPaused: 'Lancement local restauré en pause à son dernier point de contrôle.',
  notRestored:
    'Le lancement enregistré n’a pas pu être restauré. Ton plan est intact ; duplique ce projet pour recommencer.',
  reloadFirst: 'Recharge ou duplique le projet avant d’enregistrer un autre lancement.',
  otherTab:
    'Un autre onglet a enregistré le lancement de ce projet. Recharge pour récupérer son dernier point de contrôle.',
  suspended: 'Simulation en pause, car cet onglet a été suspendu. Reprends quand tu es prêt.',
  changed: 'La simulation a changé. Vérifie son état actuel et réessaie.',
  actionGone: 'Cette action de simulation n’est plus disponible.',
  resetFirst: 'Réinitialise ce lancement avant de relancer.',
  switchGone: 'Cette action d’interrupteur n’est plus disponible.',
  notSaved: 'L’action de simulation n’a pas pu être enregistrée.',
  waitSaved: 'Attends la fin de l’action de simulation enregistrée.',
} satisfies typeof en;
