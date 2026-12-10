import type { PortReasonsText } from '../../../port-reasons-copy.ts';

export default {
  reconnect: 'Reconnectez-vous avant de modifier les connexions.',
  viewer: 'Les spectateurs peuvent voir les ports, mais pas modifier les connexions.',
  reset: 'Réinitialisez la simulation avant de modifier les connexions.',
  control: 'Attendez la fin de la commande de simulation avant de modifier les connexions.',
  localSaving: 'Attendez que le projet local finisse d’enregistrer.',
  localRecover: 'Récupérez ou rouvrez le projet local avant de modifier les connexions.',
  protocol: 'Le protocole d’édition du salon est indisponible. Reconnectez-vous avant de modifier les connexions.',
  storageError: 'Le stockage local des modifications est indisponible. Rechargez avant de modifier les connexions.',
  storageOpening: 'Ouverture du stockage local des modifications avant de modifier les connexions.',
  pending: 'Attendez la modification en cours avant de modifier les connexions.',
  group: 'Sélectionnez une seule pièce pour choisir ses ports et connexions.',
  channelMismatch: '{first} et {second} utilisent des connecteurs différents. Choisissez des ports compatibles.',
  sameDirection: 'Ces ports vont dans le même sens. Reliez une sortie à une entrée, ou un ancrage à une charge mobile.',
  automaticPair: 'Cette paire utilise {pair}. Choisissez les ports proposés, ou changez les pièces ou l’écart.',
  hoistLoad: 'Un palan a besoin d’une charge mobile. Choisissez une balle, une caisse ou un autre corps libre.',
  moveLoad: 'Rapprochez la charge. {rule}',
  mountLoad:
    'Une fixation rigide a besoin d’une charge mobile. Choisissez un corps libre, pas une autre fixation ni une pièce fixe.',
  anchorLoad: 'Un ancrage de corde a besoin d’une charge mobile. Choisissez un corps libre, pas un autre ancrage.',
  driveSpacing: 'Ajustez l’écart de l’entraînement. {rule}',
  driveMatch:
    'Les ports d’entraînement doivent correspondre. Reliez un engrenage à un engrenage ou une crémaillère, une poulie à une autre poulie.',
  airPorts: 'Choisissez SORTIE AIR et ENTRÉE AIR, puis rapprochez les pièces. {rule}',
  signalPorts:
    'Les pièces de signal ont besoin d’une SORTIE de signal et d’une entrée normale, SET ou RESET. Choisissez leurs ports de signal et une pièce compatible.',
  bothFixed: 'Les deux pièces sont fixes. Un ressort a besoin d’au moins un corps mobile.',
  suspension: 'Ce port de suspension a besoin d’une charge mobile. Choisissez un corps libre et son point de ressort.',
  noPart: 'Choisissez une pièce et un port existants avant de relier.',
  samePart: 'Choisissez une autre pièce, ou annulez cette connexion.',
  linkLimit: 'La scène a atteint sa limite de connexions. Retirez-en une avant d’en ajouter une autre.',
  pairExists: 'Ces pièces sont déjà reliées. Sélectionnez cette connexion ci-dessous pour la voir ou la retirer.',
  allowance:
    'Le quota de la mission pour ce connecteur est épuisé. Retirez une connexion de ce type ou choisissez un autre montage.',
  reserved: 'Une connexion existante occupe ce point. Vérifiez ses connexions et libérez le point avant de réessayer.',
  full: '{port} est plein. Retirez une de ses connexions ou choisissez un autre port.',
  signalCycle:
    'Ce chemin de signal créerait une boucle combinatoire. Coupez la boucle ou utilisez un registre de cycle.',
  driveCycle:
    'Cet entraînement fermerait une boucle bloquée. Retirez une connexion d’entraînement avant de relier ces pièces.',
  airCycle: 'Ce tuyau d’air créerait un circuit de pression. Coupez le retour ou choisissez une autre entrée.',
  cableTaken: 'Cette charge est déjà reliée à une corde ou à un palan. Détachez son câble avant d’accrocher un palan.',
} satisfies PortReasonsText;
