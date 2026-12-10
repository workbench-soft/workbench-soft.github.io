import type { ReplayPlayerText } from './index.ts';

const fr: ReplayPlayerText = {
  launcher: {
    title: 'Rediffusions',
    description: 'Capture une simulation en pause, parcours sa chronologie, puis enregistre ou exporte la rediffusion.',
    capture: 'Capturer la rediffusion',
    library: 'Ouvrir les rediffusions',
    opening: 'Ouverture du studio de rediffusion…',
    ready: 'Prêt à capturer la simulation en cours.',
    reconnect: 'Reconnecte-toi avant de capturer une rediffusion.',
    unavailable: 'La capture de rediffusion n’est pas disponible dans cette salle.',
    pause: 'Mets la simulation en pause pour la capturer.',
    run: 'Lance la machine ou avance d’un pas avant de capturer une rediffusion.',
    saving: 'Attends la fin de l’enregistrement de la simulation.',
  },
  playback: {
    preview: 'Aperçu de la rediffusion en lecture seule',
    canvas: 'Aperçu de la machine',
    fit: 'Ajuster l’image actuelle',
    zoomIn: 'Zoom avant',
    zoomOut: 'Zoom arrière',
    zoomInLabel: 'Zoomer sur la rediffusion',
    zoomOutLabel: 'Dézoomer la rediffusion',
    help: 'Fais glisser pour déplacer. Aperçu actif : flèches pour déplacer, +/− pour zoomer, F pour ajuster. La chronologie accepte les flèches, Début et Fin.',
    physics:
      'La physique est reproduite à 60 pas fixes par seconde. Le mouvement est interpolé sur 15 échantillons par seconde ; les signaux gardent leur dernier état.',
    position: 'Position dans la rediffusion',
    play: 'Lire l’aperçu',
    pause: 'Mettre l’aperçu en pause',
    start: 'Début',
    previous: '−4 pas',
    next: '+4 pas',
    previousLabel: '−4 pas, échantillon précédent',
    nextLabel: '+4 pas, échantillon suivant',
    speed: 'Vitesse de lecture',
    timelineText: '{now} secondes sur {end} secondes',
    clockText: '{now} / {end} s · pas {tick}',
  },
};
export default fr;
