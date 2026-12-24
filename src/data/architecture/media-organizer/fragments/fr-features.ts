import type { Arch } from '../../types';

const features: Arch['features'] = {
  Scan: 'Un parcours Rust tourne hors du fil de l’interface et envoie les fichiers par lots. La table les met en tampon, donc un gros dossier coûte peu de rendus par seconde.',
  'Capture dates':
    'Un groupe de processus ExifTool reste ouvert et lit chaque lot dès que le scan le trouve. Il tourne en basse priorité sur la moitié des cœurs.',
  'Places offline':
    'Un extrait GeoNames et des contours de parcs se chargent une fois dans une grille de 1 degré. Une recherche ne lit que les cases voisines et aucun point GPS ne quitte le PC.',
  'Plan first':
    'La crate partagée des règles de dossiers donne à chaque fichier son dossier et son nom, à blanc. La table montre chaque plan avant la confirmation.',
  Moves:
    'Un seul module Rust fait chaque changement de fichier, par un renommage sans écrasement ou une copie vérifiée. Pause et Annuler arrêtent une longue copie en plein milieu et suppriment la partie inachevée. Un dossier perdu met la passe en pause, et Reprendre continue avec les fichiers restants.',
  'History, undo and redo':
    'Chaque passe écrit un journal JSONL dans le dossier de données de l’app, une ligne par fichier. Annuler et Rétablir rejouent le journal avec les mêmes contrôles. Une annulation arrêtée ou interrompue continue avec les fichiers restants.',
  Settings:
    'Le backend enregistre la destination, les modes et le domicile dans un fichier JSON. Le choix de langue reste dans le stockage de la webview.',
  'File table':
    'React dessine une ligne par fichier à partir des événements du backend. Un double clic sur un lieu ouvre Leaflet sur des tuiles OpenStreetMap.',
  'Self-update':
    'tauri-plugin-updater lit le fichier de la dernière release au démarrage et au retour de la fenêtre. Le téléchargement suit Mettre à jour et l’installation suit Redémarrer.',
  'One command install':
    'Un script PowerShell lit la version la plus récente dans le fichier de release. Il télécharge l’installeur et le lance en mode silencieux pour l’utilisateur courant.',
};

export default features;
