import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Une liste privée reste sur un seul téléphone, et une liste partagée atteint un foyer ou quelques amis par un seul lien.',
    "L'app n'a pas de serveur, donc l'offre gratuite de Firestore, 50 000 lectures et 20 000 écritures par jour, fixe le budget des listes partagées.",
  ],
  data: [
    'SQLite sur le téléphone garde les listes, les articles, les magasins, les rayons, les parcours, les noms connus et les prix. La version web lance le même SQLite sur wasm.',
    "Seules les listes partagées vont dans Firestore, sous lists/{id}/items/{itemId}, et les rayons et parcours d'un magasin sous stores/{osmId}.",
    "Une suppression met deleted = 1 et garde la ligne. dirty = 1 marque un changement que Firestore n'a pas encore reçu.",
    "Une photo est un JPEG de 360 pixels, d'environ 30 Ko, gardé dans l'article.",
  ],
  interfaces: [
    "Un lien de partage porte un id de liste aléatoire de 32 chiffres hexadécimaux, et un intent filter Android l'ouvre dans l'app.",
    "Un lien de voyage de Tripforge porte du JSON en base64url avec v, place, start, nights et jusqu'à 60 lieux.",
    "Les prix viennent du JSON derrière la recherche des sites de Woolworths et de Coles, les magasins de Nominatim et d'Overpass, les sites à voir du Worker Tripforge ou de Wikidata.",
  ],
  reliability: [
    "Chaque changement est d'abord enregistré dans SQLite et l'écran se redessine depuis cette base, donc une coche marche sans réseau. L'envoi se répète toutes les 30 secondes tant que l'app est ouverte.",
    "Le changement le plus récent gagne par article, sur le téléphone et dans les règles Firestore. Deux modifications hors ligne du même article ne fusionnent pas, et la plus tardive prend tout l'article.",
    "L'écouteur tourne une minute après le passage de l'app en arrière-plan. Une app fermée ne reçoit aucun avis, car il faudrait un serveur de notifications push.",
  ],
  security: [
    "Chaque installation se connecte à Firebase de façon anonyme, et l'id aléatoire de la liste dans le lien est le secret. Firestore refuse de lister les listes.",
    "Les règles vérifient l'id de 32 chiffres hex, les champs connus, leurs tailles et une heure d'au plus un jour d'avance. Une photo doit être des données JPEG ou une image de Wikimedia Commons.",
    "Toute personne qui a le lien peut lire, modifier et supprimer la liste, et Firebase App Check est coupé pour l'instant.",
  ],
  performance: [
    "L'envoi attend une demi-seconde, donc une rafale de coches part en une seule écriture.",
    'Les prix se chargent chez Woolworths 3 noms à la fois et chez Coles un par un. Ils restent un jour dans SQLite, et seuls les prix se redessinent.',
    "Le téléphone lit les rayons d'un magasin dans Firestore au plus une fois toutes les 10 minutes.",
  ],
  operations: [
    "Checks et Release démarrent ensemble à chaque push sur main. La release publie l'APK signé une fois Checks passés, et un Checks en échec annule le build.",
    "Un bundle Google Play se construit une fois par jour à 19 h 00 heure de Sydney, et seulement si l'app a changé.",
    "Firebase Hosting sert la version web, déployée avec les règles Firestore une fois Checks passés. L'APK de GitHub se met à jour seul, et le build Play laisse ce code de côté.",
  ],
  tradeoffs: [
    "Expo plutôt qu'une app Kotlin native, pour qu'un seul code donne aussi la page où s'ouvre un lien partagé.",
    "Des lignes Firestore plutôt qu'un serveur à nous ou WebRTC: pas de serveur à faire tourner, et une coche n'attend pas un téléphone endormi.",
    "Le changement le plus récent gagne par article plutôt qu'une fusion des champs: moins de code, mais une ancienne modification hors ligne est perdue.",
    'Firebase Hosting plutôt que GitHub Pages, car SQLite sur wasm exige les en-têtes COOP et COEP que Pages ne peut pas poser.',
  ],
};

export default design;
